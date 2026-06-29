const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  responseType: { type: String, enum: ['retrieval', 'ai', 'fallback'], default: 'ai' },
  intentMatched: { type: String },
  confidence: { type: Number, min: 0, max: 1 },
  feedback: { type: String, enum: ['positive', 'negative', null], default: null },
});

const chatSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    messages: [messageSchema],
    metadata: {
      userAgent: String,
      ip: String,
      country: String,
      referrer: String,
    },
    isResolved: { type: Boolean, default: false },
    satisfaction: { type: Number, min: 1, max: 5 },
    totalMessages: { type: Number, default: 0 },
    aiResponseCount: { type: Number, default: 0 },
    retrievalResponseCount: { type: Number, default: 0 },
    lastActivity: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

chatSessionSchema.index({ sessionId: 1 });
chatSessionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ChatSession', chatSessionSchema);
