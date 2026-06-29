const express = require('express');
const router = express.Router();
const { getDashboardStats, getConversationList } = require('../controllers/analyticsController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/dashboard', getDashboardStats);
router.get('/conversations', getConversationList);

module.exports = router;
