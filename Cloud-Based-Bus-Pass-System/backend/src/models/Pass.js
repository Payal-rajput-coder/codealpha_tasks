const mongoose = require('mongoose');

const passSchema = new mongoose.Schema({
  passId: {
    type: String,
    unique: true,
    default: () => `PASS${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  route: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Route',
    required: true,
  },
  passType: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly'],
    required: true,
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  validFrom: { type: String }, // "06:00" stop name
  validTo: { type: String }, // "22:00" stop name
  concessionCategory: {
    type: String,
    enum: ['none', 'student', 'senior', 'disabled', 'employee'],
    default: 'none',
  },
  concessionApproved: { type: Boolean, default: false },
  concessionDocument: String,
  amount: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentId: String,
  paymentOrderId: String,
  paymentMethod: String,
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled', 'suspended', 'pending_approval'],
    default: 'pending_approval',
  },
  qrCode: String, // S3 URL to QR image
  qrCodeData: String, // Encrypted payload
  qrCodeSecret: String, // For verification
  usageCount: { type: Number, default: 0 },
  usageHistory: [{
    date: Date,
    scheduleId: mongoose.Schema.Types.ObjectId,
    scannedBy: String,
    location: String,
  }],
  renewalReminders: [{
    sentAt: Date,
    channel: String, // email / sms
  }],
  autoRenew: { type: Boolean, default: false },
  previousPass: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pass',
  },
  downloadedAt: Date,
  notes: String,
  adminNotes: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

passSchema.virtual('daysRemaining').get(function () {
  if (this.status !== 'active') return 0;
  const now = new Date();
  const diff = this.endDate - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
});

passSchema.virtual('isExpired').get(function () {
  return new Date() > this.endDate;
});

passSchema.index({ user: 1, status: 1 });
passSchema.index({ passId: 1 });
passSchema.index({ endDate: 1, status: 1 });
passSchema.index({ route: 1 });

// Auto-expire passes
passSchema.pre('find', function () {
  this.where({ endDate: { $gte: new Date() } });
});

module.exports = mongoose.model('Pass', passSchema);
