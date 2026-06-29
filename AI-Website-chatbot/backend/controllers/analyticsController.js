const ChatSession = require('../models/ChatSession');
const Intent = require('../models/Intent');

exports.getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const [
      totalConversations,
      recentConversations,
      totalMessages,
      satisfactionData,
      topIntents,
      responseTypeDist,
      dailyStats,
    ] = await Promise.all([
      ChatSession.countDocuments(),
      ChatSession.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
      ChatSession.aggregate([{ $group: { _id: null, total: { $sum: '$totalMessages' } } }]),
      ChatSession.aggregate([
        { $match: { satisfaction: { $exists: true, $ne: null } } },
        { $group: { _id: null, avg: { $avg: '$satisfaction' }, count: { $sum: 1 } } },
      ]),
      Intent.find({ usageCount: { $gt: 0 } }).sort({ usageCount: -1 }).limit(10).select('displayName tag usageCount'),
      ChatSession.aggregate([
        {
          $group: {
            _id: null,
            aiResponses: { $sum: '$aiResponseCount' },
            retrievalResponses: { $sum: '$retrievalResponseCount' },
          },
        },
      ]),
      ChatSession.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            conversations: { $sum: 1 },
            messages: { $sum: '$totalMessages' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const avgSatisfaction = satisfactionData[0]?.avg || 0;
    const totalMsgs = totalMessages[0]?.total || 0;
    const aiCount = responseTypeDist[0]?.aiResponses || 0;
    const retrievalCount = responseTypeDist[0]?.retrievalResponses || 0;
    const totalResponses = aiCount + retrievalCount || 1;

    res.json({
      success: true,
      stats: {
        totalConversations,
        recentConversations,
        totalMessages: totalMsgs,
        avgSatisfaction: Math.round(avgSatisfaction * 10) / 10,
        satisfactionCount: satisfactionData[0]?.count || 0,
        topIntents,
        responseDistribution: {
          ai: Math.round((aiCount / totalResponses) * 100),
          retrieval: Math.round((retrievalCount / totalResponses) * 100),
          aiCount,
          retrievalCount,
        },
        dailyStats,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getConversationList = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const sessions = await ChatSession.find()
      .sort({ lastActivity: -1 })
      .skip(skip)
      .limit(limit)
      .select('sessionId totalMessages satisfaction createdAt lastActivity isResolved aiResponseCount retrievalResponseCount');

    const total = await ChatSession.countDocuments();

    res.json({ success: true, sessions, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
