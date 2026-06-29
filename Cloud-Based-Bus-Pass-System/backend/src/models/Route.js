const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, uppercase: true },
  order: { type: Number, required: true },
  distanceFromStart: { type: Number, required: true }, // km
  estimatedTime: { type: Number, required: true }, // minutes from start
  coordinates: {
    lat: Number,
    lng: Number,
  },
});

const routeSchema = new mongoose.Schema({
  routeNumber: {
    type: String,
    required: [true, 'Route number is required'],
    unique: true,
    uppercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: [true, 'Route name is required'],
    trim: true,
  },
  description: String,
  origin: {
    name: { type: String, required: true },
    code: { type: String, required: true, uppercase: true },
    coordinates: { lat: Number, lng: Number },
  },
  destination: {
    name: { type: String, required: true },
    code: { type: String, required: true, uppercase: true },
    coordinates: { lat: Number, lng: Number },
  },
  stops: [stopSchema],
  totalDistance: { type: Number, required: true }, // km
  estimatedDuration: { type: Number, required: true }, // minutes
  fare: {
    baseFare: { type: Number, required: true },
    perKmRate: { type: Number, required: true },
    concessionRates: {
      student: { type: Number, default: 0.5 }, // 50% discount
      senior: { type: Number, default: 0.5 },
      disabled: { type: Number, default: 0.25 },
      employee: { type: Number, default: 0.75 },
    },
  },
  passTypes: [{
    type: { type: String, enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'] },
    price: Number,
    validDays: Number,
  }],
  isActive: { type: Boolean, default: true },
  tags: [String],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

routeSchema.index({ routeNumber: 1 });
routeSchema.index({ isActive: 1 });
routeSchema.index({ 'origin.name': 'text', 'destination.name': 'text', name: 'text' });

module.exports = mongoose.model('Route', routeSchema);
