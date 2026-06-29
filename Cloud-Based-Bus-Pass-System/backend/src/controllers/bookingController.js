const Booking = require('../models/Booking');
const Schedule = require('../models/Schedule');
const Route = require('../models/Route');
const Payment = require('../models/Payment');
const { generateQRCodeData, generateQRCodeDataURL } = require('../utils/qrUtils');
const { sendEmail } = require('../services/emailService');
const logger = require('../utils/logger');

// @desc    Get all bookings for current user
// @route   GET /api/bookings
// @access  Private
exports.getMyBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { user: req.user.id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('schedule', 'departureTime arrivalTime date status')
      .populate('route', 'routeNumber name origin destination')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.status(200).json({
      success: true,
      count: bookings.length,
      total,
      pages: Math.ceil(total / limit),
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('schedule')
      .populate('route')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    // Users can only see their own bookings
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this booking.' });
    }

    res.status(200).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new booking (hold seats)
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res, next) => {
  try {
    const { scheduleId, boardingStop, droppingStop, passengers } = req.body;

    const schedule = await Schedule.findById(scheduleId).populate('route bus');
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found.' });
    }
    if (schedule.status === 'cancelled') {
      return res.status(400).json({ error: 'This schedule has been cancelled.' });
    }

    // Check seat availability
    const requestedSeats = passengers.map((p) => p.seatNumber);
    const alreadyBooked = requestedSeats.filter((s) => schedule.bookedSeats.includes(s));
    if (alreadyBooked.length > 0) {
      return res.status(409).json({
        error: `Seats ${alreadyBooked.join(', ')} are already booked.`,
      });
    }
    if (schedule.availableSeats < passengers.length) {
      return res.status(400).json({ error: 'Not enough seats available.' });
    }

    // Calculate fares
    const route = schedule.route;
    let totalAmount = 0;
    const passengersWithFare = passengers.map((p) => {
      let fare = route.fare.baseFare;
      if (p.concession && p.concession !== 'none') {
        const discount = route.fare.concessionRates[p.concession] || 1;
        fare = fare * discount;
      }
      totalAmount += fare;
      return { ...p, fareAmount: fare };
    });

    const taxAmount = totalAmount * 0.05; // 5% tax
    const finalAmount = totalAmount + taxAmount;

    // Create booking
    const booking = await Booking.create({
      user: req.user.id,
      schedule: scheduleId,
      route: route._id,
      boardingStop,
      droppingStop,
      passengers: passengersWithFare,
      totalPassengers: passengers.length,
      baseFare: totalAmount,
      taxAmount,
      totalAmount: finalAmount,
      paymentStatus: 'pending',
      status: 'pending',
    });

    // Temporarily reserve seats
    await Schedule.findByIdAndUpdate(scheduleId, {
      $push: { reservedSeats: { $each: requestedSeats } },
      $inc: { availableSeats: -passengers.length },
    });

    // Emit real-time seat update
    const io = req.app.get('io');
    if (io) {
      io.to(`schedule-${scheduleId}`).emit('seats-updated', {
        scheduleId,
        availableSeats: schedule.availableSeats - passengers.length,
      });
    }

    // Set 10-minute payment timeout
    setTimeout(async () => {
      const currentBooking = await Booking.findById(booking._id);
      if (currentBooking && currentBooking.paymentStatus === 'pending') {
        await Booking.findByIdAndUpdate(booking._id, { status: 'cancelled' });
        await Schedule.findByIdAndUpdate(scheduleId, {
          $pull: { reservedSeats: { $in: requestedSeats } },
          $inc: { availableSeats: passengers.length },
        });
        if (io) {
          io.to(`schedule-${scheduleId}`).emit('seats-updated', {
            scheduleId,
            availableSeats: schedule.availableSeats,
          });
        }
      }
    }, 10 * 60 * 1000);

    res.status(201).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm booking after payment
// @route   PUT /api/bookings/:id/confirm
// @access  Private
exports.confirmBooking = async (req, res, next) => {
  try {
    const { paymentId, paymentOrderId, paymentSignature } = req.body;

    const booking = await Booking.findById(req.params.id)
      .populate('schedule route user');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    if (booking.user._id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    // Generate encrypted QR code
    const qrPayload = {
      bookingId: booking.bookingId,
      userId: req.user.id,
      scheduleId: booking.schedule._id.toString(),
      seats: booking.passengers.map((p) => p.seatNumber),
      totalPassengers: booking.totalPassengers,
      validDate: booking.schedule.date,
      expiresAt: booking.schedule.arrivalTime,
    };

    const qrCodeData = generateQRCodeData(qrPayload);
    const qrCodeImage = await generateQRCodeDataURL(qrCodeData);

    // Move reserved to booked seats
    const seatNumbers = booking.passengers.map((p) => p.seatNumber);
    await Schedule.findByIdAndUpdate(booking.schedule._id, {
      $pull: { reservedSeats: { $in: seatNumbers } },
      $push: { bookedSeats: { $each: seatNumbers } },
    });

    // Update booking
    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      {
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentId,
        paymentOrderId,
        qrCodeData,
        qrCode: qrCodeImage,
      },
      { new: true }
    ).populate('schedule route');

    // Send confirmation email
    try {
      await sendEmail({
        to: req.user.email,
        subject: `Booking Confirmed - ${booking.bookingId}`,
        template: 'bookingConfirmation',
        data: {
          name: req.user.name,
          booking: updatedBooking,
          qrCode: qrCodeImage,
        },
      });
    } catch (emailErr) {
      logger.error('Email send failed:', emailErr);
    }

    res.status(200).json({ success: true, booking: updatedBooking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    if (!['confirmed', 'pending'].includes(booking.status)) {
      return res.status(400).json({ error: 'This booking cannot be cancelled.' });
    }

    // Calculate refund (70% if cancelled 24h before, 0% otherwise)
    const schedule = await Schedule.findById(booking.schedule);
    const hoursUntilDeparture = (new Date(schedule.date) - new Date()) / (1000 * 60 * 60);
    const refundAmount = hoursUntilDeparture > 24 ? booking.totalAmount * 0.7 : 0;

    // Release seats
    const seatNumbers = booking.passengers.map((p) => p.seatNumber);
    await Schedule.findByIdAndUpdate(booking.schedule, {
      $pull: { bookedSeats: { $in: seatNumbers }, reservedSeats: { $in: seatNumbers } },
      $inc: { availableSeats: seatNumbers.length },
    });

    await Booking.findByIdAndUpdate(req.params.id, {
      status: 'cancelled',
      cancellationReason: req.body.reason || 'User requested cancellation',
      cancelledAt: new Date(),
      refundAmount,
      refundStatus: refundAmount > 0 ? 'pending' : 'not_applicable',
    });

    const io = req.app.get('io');
    if (io) {
      io.to(`schedule-${booking.schedule}`).emit('seats-updated', {
        scheduleId: booking.schedule,
        releasedSeats: seatNumbers,
      });
    }

    res.status(200).json({ success: true, message: 'Booking cancelled.', refundAmount });
  } catch (error) {
    next(error);
  }
};

// @desc    Download booking ticket
// @route   GET /api/bookings/:id/ticket
// @access  Private
exports.downloadTicket = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('schedule route user');

    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ error: 'Ticket is only available for confirmed bookings.' });
    }

    await Booking.findByIdAndUpdate(req.params.id, { ticketDownloaded: true });

    res.status(200).json({ success: true, booking, qrCode: booking.qrCode });
  } catch (error) {
    next(error);
  }
};
