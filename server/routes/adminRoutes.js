const express = require('express');
const {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getAllBookings,
  getReports,
  getAllSchedules,
  updateScheduleStatus,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/bookings', getAllBookings);
router.get('/reports', getReports);
router.get('/schedules', getAllSchedules);
router.put('/schedules/:trainId', updateScheduleStatus);

module.exports = router;
