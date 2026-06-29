const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/toggle-status', adminController.toggleUserStatus);
router.get('/bookings', adminController.getAllBookings);
router.put('/passes/:id/approve', adminController.approvePass);
router.put('/passes/:id/reject', adminController.rejectPass);
router.get('/analytics', adminController.getAnalytics);

module.exports = router;
