const { v4: uuidv4 } = require('uuid');
const Intent = require('../models/Intent');
const ChatSession = require('../models/ChatSession');
const { findBestIntent, getRandomResponse, getThreshold } = require('../utils/intentMatcher');
const { generateAIResponse, getFallbackResponse } = require('../utils/aiService');

exports.sendMessage = async (req, res) => {
  const startTime = Date.now();
  try {
    const { message, sessionId, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    const sid = sessionId || uuidv4();

    // Load active intents
    const intents = await Intent.find({ isActive: true });

    // Intent matching
    const { intent, confidence } = findBestIntent(message, intents);
    const threshold = intent ? getThreshold(intent.category) : 0.35;

    let response, responseType, quickReplies = [];

    if (intent && confidence >= threshold) {
      // Retrieval-based response
      response = getRandomResponse(intent);
      responseType = 'retrieval';
      quickReplies = intent.quickReplies || [];

      // Update usage count
      await Intent.findByIdAndUpdate(intent._id, { $inc: { usageCount: 1 } });
    } else {
      // AI fallback
      try {
        response = await generateAIResponse(message, history);
        responseType = 'ai';
      } catch (err) {
        response = getFallbackResponse();
        responseType = 'fallback';
      }
    }

    // Save to session
    await upsertSession(sid, message, response, responseType, intent?.tag, confidence, req);

    res.json({
      success: true,
      response,
      responseType,
      quickReplies,
      confidence: confidence || null,
      sessionId: sid,
      responseTime: Date.now() - startTime,
    });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to process message.',
      response: getFallbackResponse(),
    });
  }
};

async function upsertSession(sessionId, userMsg, botMsg, responseType, intentTag, confidence, req) {
  try {
    const userMessage = {
      role: 'user',
      content: userMsg,
      timestamp: new Date(),
    };
    const botMessage = {
      role: 'assistant',
      content: botMsg,
      timestamp: new Date(),
      responseType,
      intentMatched: intentTag,
      confidence,
    };

    await ChatSession.findOneAndUpdate(
      { sessionId },
      {
        $push: { messages: { $each: [userMessage, botMessage] } },
        $inc: {
          totalMessages: 2,
          aiResponseCount: responseType === 'ai' ? 1 : 0,
          retrievalResponseCount: responseType === 'retrieval' ? 1 : 0,
        },
        $set: {
          lastActivity: new Date(),
          'metadata.userAgent': req.headers['user-agent'],
          'metadata.ip': req.ip,
          'metadata.referrer': req.headers.referer,
        },
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.error('Session save error:', err.message);
  }
}

exports.getSession = async (req, res) => {
  try {
    const session = await ChatSession.findOne({ sessionId: req.params.sessionId });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found.' });
    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllSessions = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const sessions = await ChatSession.find()
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(limit)
      .select('-messages');

    const total = await ChatSession.countDocuments();

    res.json({ success: true, sessions, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.submitFeedback = async (req, res) => {
  try {
    const { sessionId, satisfaction } = req.body;
    await ChatSession.findOneAndUpdate({ sessionId }, { satisfaction, isResolved: true });
    res.json({ success: true, message: 'Feedback submitted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
