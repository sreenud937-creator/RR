const express = require('express');
const {
  createBooking,
  getMyBookings,
  getBookingById,
  getBookingByPnr,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const { validateBookingInput } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/pnr/:pnr', getBookingByPnr);
router.get('/my-bookings', protect, getMyBookings);
router.post('/', protect, validateBookingInput, createBooking);
router.get('/:id', protect, getBookingById);
router.put('/:id/cancel', protect, cancelBooking);

module.exports = router;
