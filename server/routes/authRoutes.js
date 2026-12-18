const express = require('express');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  addSavedPassenger,
  removeSavedPassenger,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegisterInput } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateRegisterInput, register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/saved-passengers', protect, addSavedPassenger);
router.delete('/saved-passengers/:passengerId', protect, removeSavedPassenger);

module.exports = router;
