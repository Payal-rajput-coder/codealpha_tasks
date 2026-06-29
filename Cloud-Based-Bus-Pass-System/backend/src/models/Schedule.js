const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true,
  },
  bus: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bus',
    required: true,
  },
  departureTime: { type: String, required: true }, // "HH:MM" format
  arrivalTime: { type: String, required: true },
  date: { type: Date, required: true },
  daysOfWeek: [{
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
  }],
  isRecurring: { type: Boolean, default: false },
  recurringUntil: Date,
  availableSeats: { type: Number, required: true },
  bookedSeats: [{ type: String }], // seat numbers
  reservedSeats: [{ type: String }], // temporarily held
  status: {
    type: String,
    enum: ['scheduled', 'boarding', 'departed', 'arrived', 'cancelled', 'delayed'],
    default: 'scheduled',
  },
  delay: { type: Number, default: 0 }, // minutes
  delayReason: String,
  cancellationReason: String,
  fare: Number, // Override route fare if needed
  platform: String,
  tripNumber: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

scheduleSchema.virtual('occupancyRate').get(function () {
  if (!this.bus) return 0;
  return ((this.bus.totalSeats - this.availableSeats) / this.bus.totalSeats * 100).toFixed(1);
});

scheduleSchema.index({ route: 1, date: 1 });
scheduleSchema.index({ bus: 1, date: 1 });
scheduleSchema.index({ date: 1, status: 1 });
scheduleSchema.index({ departureTime: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);
