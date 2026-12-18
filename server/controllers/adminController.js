const User = require('../models/User');
const Train = require('../models/Train');
const Station = require('../models/Station');
const Booking = require('../models/Booking');
const Schedule = require('../models/Schedule');

// @desc    Get admin dashboard statistics & chart data
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalTrains,
      activeTrains,
      totalStations,
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      revenueAgg,
      categoryStats,
      recentBookings,
    ] = await Promise.all([
      User.countDocuments({}),
      Train.countDocuments({}),
      Train.countDocuments({ status: 'active' }),
      Station.countDocuments({}),
      Booking.countDocuments({}),
      Booking.countDocuments({ bookingStatus: 'CONFIRMED' }),
      Booking.countDocuments({ bookingStatus: 'CANCELLED' }),
      Booking.aggregate([
        { $match: { bookingStatus: 'CONFIRMED' } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalFare' } } },
      ]),
      Train.aggregate([
        { $group: { _id: '$trainType', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Booking.find({})
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalTrains,
        activeTrains,
        totalStations,
        totalBookings,
        confirmedBookings,
        cancelledBookings,
        totalRevenue,
      },
      trainsByCategory: categoryStats,
      recentBookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered users with search
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const { q } = req.query;
    const filter = {};
    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { mobile: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active/suspended status
// @route   PUT /api/admin/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid account status.' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot suspend your own admin account.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.status(200).json({
      success: true,
      message: `User account marked as ${status}.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings with PNR/status filtering
// @route   GET /api/admin/bookings
// @access  Private/Admin
const getAllBookings = async (req, res, next) => {
  try {
    const { pnr, status } = req.query;
    const filter = {};
    if (pnr && pnr.trim()) {
      const regex = new RegExp(pnr.trim(), 'i');
      filter.$or = [{ pnr: regex }, { bookingId: regex }];
    }
    if (status && ['CONFIRMED', 'CANCELLED'].includes(status)) {
      filter.bookingStatus = status;
    }

    const bookings = await Booking.find(filter)
      .populate('userId', 'name email mobile')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get operational & revenue demonstration reports
// @route   GET /api/admin/reports
// @access  Private/Admin
const getReports = async (req, res, next) => {
  try {
    const [dailyBookings, monthlyBookings, popularRoutes, trains] = await Promise.all([
      Booking.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            bookings: { $sum: 1 },
            revenue: {
              $sum: { $cond: [{ $eq: ['$bookingStatus', 'CONFIRMED'] }, '$totalFare', 0] },
            },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 14 },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            bookings: { $sum: 1 },
            confirmed: {
              $sum: { $cond: [{ $eq: ['$bookingStatus', 'CONFIRMED'] }, 1, 0] },
            },
            cancelled: {
              $sum: { $cond: [{ $eq: ['$bookingStatus', 'CANCELLED'] }, 1, 0] },
            },
            revenue: {
              $sum: { $cond: [{ $eq: ['$bookingStatus', 'CONFIRMED'] }, '$totalFare', 0] },
            },
          },
        },
        { $sort: { _id: -1 } },
        { $limit: 12 },
      ]),
      Booking.aggregate([
        {
          $group: {
            _id: {
              from: '$fromStation.stationCode',
              to: '$toStation.stationCode',
            },
            count: { $sum: 1 },
            revenue: {
              $sum: { $cond: [{ $eq: ['$bookingStatus', 'CONFIRMED'] }, '$totalFare', 0] },
            },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Train.find({}).select('trainNumber trainName trainType coaches'),
    ]);

    const trainUtilization = trains.map((t) => {
      const total = t.coaches.reduce((acc, c) => acc + c.totalSeats, 0);
      const available = t.coaches.reduce((acc, c) => acc + c.availableSeats, 0);
      const booked = Math.max(0, total - available);
      const occupancyRate = total > 0 ? Math.round((booked / total) * 100) : 0;
      return {
        trainNumber: t.trainNumber,
        trainName: t.trainName,
        trainType: t.trainType,
        totalSeats: total,
        bookedSeats: booked,
        availableSeats: available,
        occupancyRate,
      };
    });

    res.status(200).json({
      success: true,
      dailyBookings: dailyBookings.reverse(),
      monthlyBookings,
      popularRoutes,
      trainUtilization,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all train schedules
// @route   GET /api/admin/schedules
// @access  Private/Admin
const getAllSchedules = async (req, res, next) => {
  try {
    const schedules = await Schedule.find({})
      .populate('train', 'trainNumber trainName trainType source destination departureTime arrivalTime')
      .sort({ trainNumber: 1 });
    res.status(200).json({
      success: true,
      schedules,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update schedule / live demo status for a train
// @route   PUT /api/admin/schedules/:trainId
// @access  Private/Admin
const updateScheduleStatus = async (req, res, next) => {
  try {
    const { runningDays, liveStatus } = req.body;
    const schedule = await Schedule.findOne({ train: req.params.trainId });
    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Schedule not found for this train.' });
    }

    if (Array.isArray(runningDays) && runningDays.length) {
      schedule.runningDays = runningDays;
      await Train.findByIdAndUpdate(req.params.trainId, { runningDays });
    }

    if (liveStatus) {
      schedule.liveStatus = {
        ...schedule.liveStatus.toObject(),
        ...liveStatus,
        isSimulatedDemo: true,
        lastUpdated: new Date(),
      };
    }

    await schedule.save();
    res.status(200).json({
      success: true,
      message: 'Train schedule and demonstration status updated.',
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAllBookings,
  getReports,
  getAllSchedules,
  updateScheduleStatus,
};
