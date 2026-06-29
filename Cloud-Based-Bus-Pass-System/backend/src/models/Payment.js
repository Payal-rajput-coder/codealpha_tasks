const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    unique: true,
    default: () => `TXN${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  referenceType: {
    type: String,
    enum: ['booking', 'pass'],
    required: true,
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'referenceTypeModel',
  },
  referenceTypeModel: {
    type: String,
    enum: ['Booking', 'Pass'],
  },
  gateway: {
    type: String,
    enum: ['razorpay', 'stripe', 'cash', 'upi'],
    required: true,
  },
  gatewayOrderId: String,
  gatewayPaymentId: String,
  gatewaySignature: String,
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: {
    type: String,
    enum: ['created', 'attempted', 'paid', 'failed', 'refunded', 'partially_refunded'],
    default: 'created',
  },
  refundAmount: Number,
  refundId: String,
  refundReason: String,
  refundedAt: Date,
  metadata: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  failureReason: String,
  attempts: { type: Number, default: 0 },
  paidAt: Date,
}, {
  timestamps: true,
});

paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ gatewayPaymentId: 1 });
paymentSchema.index({ status: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
