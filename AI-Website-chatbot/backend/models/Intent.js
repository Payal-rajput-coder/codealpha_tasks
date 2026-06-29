const mongoose = require('mongoose');

const intentSchema = new mongoose.Schema(
  {
    tag: { type: String, required: true, unique: true, trim: true, lowercase: true },
    displayName: { type: String, required: true, trim: true },
    patterns: [{ type: String, trim: true }],
    responses: [{ type: String, trim: true }],
    quickReplies: [{ type: String, trim: true }],
    category: {
      type: String,
      enum: ['greeting', 'farewell', 'thanks', 'faq', 'support', 'sales', 'general', 'fallback'],
      default: 'general',
    },
    isActive: { type: Boolean, default: true },
    priority: { type: Number, default: 0 },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

intentSchema.index({ tag: 1 });
intentSchema.index({ patterns: 'text' });

module.exports = mongoose.model('Intent', intentSchema);
