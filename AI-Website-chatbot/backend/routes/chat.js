const express = require('express');
const router = express.Router();
const { sendMessage, getSession, getAllSessions, submitFeedback } = require('../controllers/chatController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/message', sendMessage);
router.get('/session/:sessionId', protect, adminOnly, getSession);
router.get('/sessions', protect, adminOnly, getAllSessions);
router.post('/feedback', submitFeedback);

module.exports = router;
