const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/stripe/webhook', express.raw({ type: 'application/json' }), paymentController.stripeWebhook);

router.use(protect);

router.post('/razorpay/create-order', paymentController.createRazorpayOrder);
router.post('/razorpay/verify', paymentController.verifyRazorpayPayment);
router.post('/stripe/create-intent', paymentController.createStripeIntent);
router.get('/history', paymentController.getPaymentHistory);
router.post('/:id/refund', paymentController.requestRefund);

module.exports = router;
