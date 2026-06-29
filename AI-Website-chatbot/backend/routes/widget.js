const express = require('express');
const router = express.Router();

// Widget configuration endpoint - public
router.get('/config', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.json({
    success: true,
    config: {
      botName: process.env.BOT_NAME || 'AI Assistant',
      welcomeMessage: process.env.WELCOME_MESSAGE || 'Hi there! 👋 How can I help you today?',
      primaryColor: process.env.PRIMARY_COLOR || '#6366f1',
      quickReplies: ['Getting Started', 'Features', 'Pricing', 'Support'],
      placeholder: 'Type your message...',
    },
  });
});

module.exports = router;
