const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const passengerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  seatNumber: { type: String, required: true },
  concession: { type: String, enum: ['none', 'student', 'senior', 'disabled'], default: 'none' },
  fareAmount: { type: Number, required: true },
});

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    unique: true,
    default: () => `BK${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  schedule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Schedule',
    required: true,
  },
  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true,
  },
  boardingStop: { type: String, required: true },
  droppingStop: { type: String, required: true },
  passengers: [passengerSchema],
  totalPassengers: { type: Number, required: true },
  baseFare: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  discountAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded', 'partial_refund'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'stripe', 'upi', 'cash', 'pass'],
  },
  paymentId: String, // Payment gateway transaction ID
  paymentOrderId: String,
  status: {
    type: String,
    enum: ['confirmed', 'pending', 'cancelled', 'completed', 'no_show'],
    default: 'pending',
  },
  qrCode: String, // URL to QR code image
  qrCodeData: String, // Encrypted QR code payload
  ticketDownloaded: { type: Boolean, default: false },
  cancellationReason: String,
  cancelledAt: Date,
  refundAmount: Number,
  refundStatus: { type: String, enum: ['not_applicable', 'pending', 'processed'] },
  checkedIn: { type: Boolean, default: false },
  checkedInAt: Date,
  notes: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ bookingId: 1 });
bookingSchema.index({ schedule: 1 });
bookingSchema.index({ status: 1, paymentStatus: 1 });
bookingSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
