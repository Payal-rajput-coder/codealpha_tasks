const Razorpay = require('razorpay');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Pass = require('../models/Pass');
const logger = require('../utils/logger');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Razorpay order
// @route   POST /api/payments/razorpay/create-order
// @access  Private
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', referenceType, referenceId, notes = {} } = req.body;

    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency,
      receipt: `rcpt_${Date.now()}`,
      notes: {
        userId: req.user.id,
        referenceType,
        referenceId,
        ...notes,
      },
    };

    const order = await razorpay.orders.create(options);

    // Create payment record
    await Payment.create({
      user: req.user.id,
      referenceType,
      referenceId,
      referenceTypeModel: referenceType === 'booking' ? 'Booking' : 'Pass',
      gateway: 'razorpay',
      gatewayOrderId: order.id,
      amount,
      currency,
      status: 'created',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.status(201).json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/payments/razorpay/verify
// @access  Private
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, referenceType, referenceId } = req.body;

    // Verify signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      await Payment.findOneAndUpdate(
        { gatewayOrderId: razorpay_order_id },
        { status: 'failed', failureReason: 'Invalid signature' }
      );
      return res.status(400).json({ success: false, error: 'Payment verification failed.' });
    }

    // Update payment record
    await Payment.findOneAndUpdate(
      { gatewayOrderId: razorpay_order_id },
      {
        gatewayPaymentId: razorpay_payment_id,
        gatewaySignature: razorpay_signature,
        status: 'paid',
        paidAt: new Date(),
      }
    );

    res.status(200).json({
      success: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create Stripe payment intent
// @route   POST /api/payments/stripe/create-intent
// @access  Private
exports.createStripeIntent = async (req, res, next) => {
  try {
    const { amount, currency = 'inr', referenceType, referenceId } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: {
        userId: req.user.id,
        referenceType,
        referenceId,
      },
      automatic_payment_methods: { enabled: true },
    });

    await Payment.create({
      user: req.user.id,
      referenceType,
      referenceId,
      referenceTypeModel: referenceType === 'booking' ? 'Booking' : 'Pass',
      gateway: 'stripe',
      gatewayOrderId: paymentIntent.id,
      amount,
      currency: currency.toUpperCase(),
      status: 'created',
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe webhook handler
// @route   POST /api/payments/stripe/webhook
// @access  Public (Stripe signature verified)
exports.stripeWebhook = async (req, res, next) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const pi = event.data.object;
      await Payment.findOneAndUpdate(
        { gatewayOrderId: pi.id },
        { status: 'paid', gatewayPaymentId: pi.id, paidAt: new Date() }
      );
      break;
    }
    case 'payment_intent.payment_failed': {
      const pi = event.data.object;
      await Payment.findOneAndUpdate(
        { gatewayOrderId: pi.id },
        { status: 'failed', failureReason: pi.last_payment_error?.message }
      );
      break;
    }
    case 'refund.created': {
      const refund = event.data.object;
      await Payment.findOneAndUpdate(
        { gatewayPaymentId: refund.payment_intent },
        { status: 'refunded', refundId: refund.id, refundedAt: new Date() }
      );
      break;
    }
  }

  res.json({ received: true });
};

// @desc    Get payment history
// @route   GET /api/payments/history
// @access  Private
exports.getPaymentHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const payments = await Payment.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments({ user: req.user.id });

    res.status(200).json({
      success: true,
      count: payments.length,
      total,
      pages: Math.ceil(total / limit),
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request refund
// @route   POST /api/payments/:id/refund
// @access  Private
exports.requestRefund = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found.' });
    if (payment.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    if (payment.status !== 'paid') {
      return res.status(400).json({ error: 'This payment cannot be refunded.' });
    }

    // Process refund via gateway
    if (payment.gateway === 'razorpay' && payment.gatewayPaymentId) {
      const refund = await razorpay.payments.refund(payment.gatewayPaymentId, {
        amount: Math.round((req.body.amount || payment.amount) * 100),
        notes: { reason: req.body.reason },
      });
      await Payment.findByIdAndUpdate(req.params.id, {
        status: 'refunded',
        refundId: refund.id,
        refundAmount: req.body.amount || payment.amount,
        refundReason: req.body.reason,
        refundedAt: new Date(),
      });
    } else if (payment.gateway === 'stripe' && payment.gatewayPaymentId) {
      const refund = await stripe.refunds.create({
        payment_intent: payment.gatewayOrderId,
        amount: Math.round((req.body.amount || payment.amount) * 100),
      });
      await Payment.findByIdAndUpdate(req.params.id, {
        status: 'refunded',
        refundId: refund.id,
        refundAmount: req.body.amount || payment.amount,
        refundedAt: new Date(),
      });
    }

    res.status(200).json({ success: true, message: 'Refund initiated successfully.' });
  } catch (error) {
    next(error);
  }
};
