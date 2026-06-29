const express = require('express');
const router = express.Router();
const Schedule = require('../models/Schedule');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const { routeId, date, status = 'scheduled' } = req.query;
    const query = {};
    if (routeId) query.route = routeId;
    if (date) {
      const d = new Date(date);
      query.date = { $gte: new Date(d.setHours(0,0,0,0)), $lte: new Date(d.setHours(23,59,59,999)) };
    }
    if (status) query.status = status;

    const schedules = await Schedule.find(query)
      .populate('route', 'routeNumber name origin destination fare')
      .populate('bus', 'busNumber type totalSeats amenities')
      .sort({ departureTime: 1 });

    res.json({ success: true, count: schedules.length, schedules });
  } catch (err) { next(err); }
});

router.get('/:id/seats', async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate('bus', 'seats totalSeats busNumber');
    if (!schedule) return res.status(404).json({ error: 'Schedule not found' });

    const seatStatus = schedule.bus.seats.map(seat => ({
      seatNumber: seat.seatNumber,
      row: seat.row,
      column: seat.column,
      isWindow: seat.isWindow,
      isDisabled: seat.isDisabled,
      status: schedule.bookedSeats.includes(seat.seatNumber)
        ? 'booked'
        : schedule.reservedSeats.includes(seat.seatNumber)
        ? 'reserved'
        : 'available',
    }));

    res.json({ success: true, seats: seatStatus, availableSeats: schedule.availableSeats });
  } catch (err) { next(err); }
});

router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const Bus = require('../models/Bus');
    const bus = await Bus.findById(req.body.bus);
    if (!bus) return res.status(404).json({ error: 'Bus not found' });
    const schedule = await Schedule.create({ ...req.body, availableSeats: bus.totalSeats });
    res.status(201).json({ success: true, schedule });
  } catch (err) { next(err); }
});

router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const schedule = await Schedule.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, schedule });
  } catch (err) { next(err); }
});

module.exports = router;
