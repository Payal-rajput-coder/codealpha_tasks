const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, unique: true },
    totalConversations: { type: Number, default: 0 },
    totalMessages: { type: Number, default: 0 },
    aiResponses: { type: Number, default: 0 },
    retrievalResponses: { type: Number, default: 0 },
    fallbackResponses: { type: Number, default: 0 },
    avgResponseTime: { type: Number, default: 0 },
    satisfactionScores: [Number],
    topIntents: [
      {
        intent: String,
        count: Number,
      },
    ],
    uniqueUsers: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Analytics', analyticsSchema);
