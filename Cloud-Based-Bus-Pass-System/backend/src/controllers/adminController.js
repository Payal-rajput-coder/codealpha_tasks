const User = require('../models/User');
const Booking = require('../models/Booking');
const Pass = require('../models/Pass');
const Route = require('../models/Route');
const Bus = require('../models/Bus');
const Schedule = require('../models/Schedule');
const Payment = require('../models/Payment');
const logger = require('../utils/logger');

// @desc    Get dashboard stats
// @route   GET /api/admin/dashboard
// @access  Admin
exports.getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalUsers, activeUsers, totalRoutes, activeRoutes,
      totalBuses, activeBuses, totalBookings, todayBookings,
      totalRevenue, monthRevenue, activePasses, pendingApprovals,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', isActive: true }),
      Route.countDocuments(),
      Route.countDocuments({ isActive: true }),
      Bus.countDocuments(),
      Bus.countDocuments({ status: 'active' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'confirmed', createdAt: { $gte: new Date(today.setHours(0, 0, 0, 0)) } }),
      Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Payment.aggregate([{ $match: { status: 'paid', createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Pass.countDocuments({ status: 'active' }),
      Pass.countDocuments({ status: 'pending_approval' }),
    ]);

    // Revenue last 7 days
    const revenueByDay = await Payment.aggregate([
      {
        $match: {
          status: 'paid',
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Bookings by route (top 5)
    const bookingsByRoute = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: '$route', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'routes', localField: '_id', foreignField: '_id', as: 'route' } },
      { $unwind: '$route' },
      { $project: { routeName: '$route.name', routeNumber: '$route.routeNumber', count: 1 } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        users: { total: totalUsers, active: activeUsers },
        routes: { total: totalRoutes, active: activeRoutes },
        buses: { total: totalBuses, active: activeBuses },
        bookings: { total: totalBookings, today: todayBookings },
        revenue: {
          total: totalRevenue[0]?.total || 0,
          month: monthRevenue[0]?.total || 0,
        },
        passes: { active: activePasses, pendingApprovals },
      },
      charts: { revenueByDay, bookingsByRoute },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
// @access  Admin
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, role, isActive } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.status(200).json({ success: true, count: users.length, total, pages: Math.ceil(total / limit), users });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Admin
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve concession pass
// @route   PUT /api/admin/passes/:id/approve
// @access  Admin
exports.approvePass = async (req, res, next) => {
  try {
    const pass = await Pass.findByIdAndUpdate(
      req.params.id,
      {
        concessionApproved: true,
        status: 'active',
        adminNotes: req.body.notes,
      },
      { new: true }
    ).populate('user route');

    if (!pass) return res.status(404).json({ error: 'Pass not found.' });

    res.status(200).json({ success: true, message: 'Pass approved.', pass });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject pass
// @route   PUT /api/admin/passes/:id/reject
// @access  Admin
exports.rejectPass = async (req, res, next) => {
  try {
    const pass = await Pass.findByIdAndUpdate(
      req.params.id,
      {
        status: 'cancelled',
        adminNotes: req.body.reason || 'Pass rejected by admin',
      },
      { new: true }
    );

    if (!pass) return res.status(404).json({ error: 'Pass not found.' });

    res.status(200).json({ success: true, message: 'Pass rejected.', pass });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/admin/bookings
// @access  Admin
exports.getAllBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, startDate, endDate } = req.query;
    const query = {};
    if (status) query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const bookings = await Booking.find(query)
      .populate('user', 'name email phone')
      .populate('route', 'routeNumber name')
      .populate('schedule', 'departureTime date')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.status(200).json({ success: true, count: bookings.length, total, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get analytics report
// @route   GET /api/admin/analytics
// @access  Admin
exports.getAnalytics = async (req, res, next) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [bookingTrend, revenueTrend, popularRoutes, userGrowth] = await Promise.all([
      Booking.aggregate([
        { $match: { createdAt: { $gte: startDate }, status: 'confirmed' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Payment.aggregate([
        { $match: { createdAt: { $gte: startDate }, status: 'paid' } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$amount' } } },
        { $sort: { _id: 1 } },
      ]),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        { $group: { _id: '$route', count: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
        { $lookup: { from: 'routes', localField: '_id', foreignField: '_id', as: 'route' } },
        { $unwind: '$route' },
      ]),
      User.aggregate([
        { $match: { role: 'user', createdAt: { $gte: startDate } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.status(200).json({ success: true, analytics: { bookingTrend, revenueTrend, popularRoutes, userGrowth } });
  } catch (error) {
    next(error);
  }
};
