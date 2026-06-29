const Pass = require('../models/Pass');
const Route = require('../models/Route');
const { generateQRCodeData, generateQRCodeDataURL } = require('../utils/qrUtils');
const { sendEmail } = require('../services/emailService');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

// @desc    Get user's passes
// @route   GET /api/passes
// @access  Private
exports.getMyPasses = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { user: req.user.id };
    if (status) query.status = status;

    // Override the pre-find hook for this query
    const passes = await Pass.find(query)
      .setOptions({ sanitizeFilter: true })
      .where({}) // Reset the auto-expire filter
      .find(query)
      .populate('route', 'routeNumber name origin destination')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.status(200).json({ success: true, count: passes.length, passes });
  } catch (error) {
    next(error);
  }
};

// @desc    Create/purchase a pass
// @route   POST /api/passes
// @access  Private
exports.createPass = async (req, res, next) => {
  try {
    const { routeId, passType, concessionCategory } = req.body;

    const route = await Route.findById(routeId);
    if (!route) return res.status(404).json({ error: 'Route not found.' });
    if (!route.isActive) return res.status(400).json({ error: 'Route is not active.' });

    const passTypeConfig = route.passTypes.find((pt) => pt.type === passType);
    if (!passTypeConfig) {
      return res.status(400).json({ error: `Pass type '${passType}' not available for this route.` });
    }

    // Calculate dates
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + passTypeConfig.validDays);

    // Apply concession discount
    let amount = passTypeConfig.price;
    const needsConcessionApproval = concessionCategory && concessionCategory !== 'none';
    if (needsConcessionApproval && req.user.concessionCategory === concessionCategory && req.user.concessionVerified) {
      const discount = route.fare.concessionRates[concessionCategory] || 1;
      amount = amount * discount;
    }

    const pass = await Pass.create({
      user: req.user.id,
      route: routeId,
      passType,
      startDate,
      endDate,
      concessionCategory: concessionCategory || 'none',
      concessionApproved: !needsConcessionApproval,
      amount,
      status: needsConcessionApproval && !req.user.concessionVerified ? 'pending_approval' : 'active',
      paymentStatus: 'pending',
    });

    res.status(201).json({ success: true, pass });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate pass after payment
// @route   PUT /api/passes/:id/activate
// @access  Private
exports.activatePass = async (req, res, next) => {
  try {
    const { paymentId, paymentOrderId } = req.body;

    const pass = await Pass.findById(req.params.id).populate('route user');
    if (!pass) return res.status(404).json({ error: 'Pass not found.' });
    if (pass.user._id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    // Generate encrypted QR code
    const secret = uuidv4();
    const qrPayload = {
      passId: pass.passId,
      userId: req.user.id,
      routeId: pass.route._id.toString(),
      passType: pass.passType,
      startDate: pass.startDate.toISOString(),
      endDate: pass.endDate.toISOString(),
      secret,
    };

    const qrCodeData = generateQRCodeData(qrPayload);
    const qrCodeImage = await generateQRCodeDataURL(qrCodeData);

    const updatedPass = await Pass.findByIdAndUpdate(
      req.params.id,
      {
        status: 'active',
        paymentStatus: 'paid',
        paymentId,
        paymentOrderId,
        qrCodeData,
        qrCode: qrCodeImage,
        qrCodeSecret: secret,
      },
      { new: true }
    ).populate('route');

    // Send confirmation email
    try {
      await sendEmail({
        to: req.user.email,
        subject: `Bus Pass Activated - ${pass.passId}`,
        template: 'passActivation',
        data: {
          name: req.user.name,
          pass: updatedPass,
          qrCode: qrCodeImage,
        },
      });
    } catch (emailErr) {
      logger.error('Email send failed:', emailErr);
    }

    res.status(200).json({ success: true, pass: updatedPass });
  } catch (error) {
    next(error);
  }
};

// @desc    Renew a pass
// @route   POST /api/passes/:id/renew
// @access  Private
exports.renewPass = async (req, res, next) => {
  try {
    const oldPass = await Pass.findById(req.params.id).populate('route');
    if (!oldPass) return res.status(404).json({ error: 'Pass not found.' });
    if (oldPass.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    const route = oldPass.route;
    const passTypeConfig = route.passTypes.find((pt) => pt.type === oldPass.passType);

    const startDate = new Date(Math.max(new Date(), oldPass.endDate));
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + passTypeConfig.validDays);

    const newPass = await Pass.create({
      user: req.user.id,
      route: route._id,
      passType: oldPass.passType,
      startDate,
      endDate,
      concessionCategory: oldPass.concessionCategory,
      concessionApproved: oldPass.concessionApproved,
      amount: passTypeConfig.price,
      status: 'active',
      paymentStatus: 'pending',
      previousPass: oldPass._id,
    });

    res.status(201).json({ success: true, pass: newPass, message: 'Pass renewal initiated. Complete payment to activate.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Download/get pass QR
// @route   GET /api/passes/:id/download
// @access  Private
exports.downloadPass = async (req, res, next) => {
  try {
    const pass = await Pass.findById(req.params.id)
      .populate('route', 'routeNumber name origin destination')
      .populate('user', 'name email phone');

    if (!pass) return res.status(404).json({ error: 'Pass not found.' });
    if (pass.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized.' });
    }
    if (pass.status !== 'active') {
      return res.status(400).json({ error: 'Pass is not active.' });
    }

    await Pass.findByIdAndUpdate(req.params.id, { downloadedAt: new Date() });

    res.status(200).json({ success: true, pass, qrCode: pass.qrCode });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify pass QR (for conductor)
// @route   POST /api/passes/verify
// @access  Private (conductor/admin)
exports.verifyPass = async (req, res, next) => {
  try {
    const { qrCodeData, scheduleId } = req.body;
    const { verifyQRCodeData } = require('../utils/qrUtils');

    const result = verifyQRCodeData(qrCodeData);
    if (!result.valid) {
      return res.status(400).json({ valid: false, error: result.error });
    }

    const pass = await Pass.findOne({ passId: result.data.passId })
      .populate('user', 'name email phone')
      .populate('route', 'routeNumber name');

    if (!pass) {
      return res.status(404).json({ valid: false, error: 'Pass not found.' });
    }

    if (pass.status !== 'active') {
      return res.status(400).json({ valid: false, error: `Pass is ${pass.status}.` });
    }

    if (new Date() > pass.endDate) {
      await Pass.findByIdAndUpdate(pass._id, { status: 'expired' });
      return res.status(400).json({ valid: false, error: 'Pass has expired.' });
    }

    // Record usage
    await Pass.findByIdAndUpdate(pass._id, {
      $inc: { usageCount: 1 },
      $push: {
        usageHistory: {
          date: new Date(),
          scheduleId,
          scannedBy: req.user.name,
        },
      },
    });

    res.status(200).json({
      valid: true,
      pass: {
        passId: pass.passId,
        passType: pass.passType,
        endDate: pass.endDate,
        daysRemaining: pass.daysRemaining,
        user: pass.user,
        route: pass.route,
      },
    });
  } catch (error) {
    next(error);
  }
};
