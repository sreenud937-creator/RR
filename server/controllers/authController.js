const crypto = require('crypto');
const User = require('../models/User');
const Notification = require('../models/Notification');
const generateToken = require('../utils/generateToken');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  mobile: user.mobile,
  role: user.role,
  status: user.status,
  savedPassengers: user.savedPassengers || [],
  createdAt: user.createdAt,
});

// @desc    Register a new customer account
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, mobile, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      mobile: String(mobile).trim(),
      password,
      role: 'customer',
    });

    await Notification.create({
      userId: user._id,
      title: 'Welcome to RailReserve',
      message: `Hello ${user.name}, your RailReserve account is active. You can now search trains, book e-tickets, and track PNRs.`,
      type: 'SYSTEM',
    });

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get JWT
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account is suspended. Please contact support.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, mobile } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name && name.trim().length >= 2) user.name = name.trim();
    if (mobile && /^[6-9]\d{9}$/.test(String(mobile).trim())) {
      user.mobile = String(mobile).trim();
    } else if (mobile) {
      return res.status(400).json({ success: false, message: 'Invalid 10-digit Indian mobile number.' });
    }

    await user.save();
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Provide current password and a new password of at least 6 characters.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password (academic demo flow returns reset token directly)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No RailReserve account found with that email.',
      });
    }

    const resetToken = crypto.randomBytes(16).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Demonstration reset token generated (SMTP email delivery disabled in academic mode).',
      demoResetToken: resetToken,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password with token
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and a new password (min 6 characters) are required.',
      });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token.',
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You may now log in.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a saved passenger to profile
// @route   POST /api/auth/saved-passengers
// @access  Private
const addSavedPassenger = async (req, res, next) => {
  try {
    const { fullName, age, gender, passengerCategory } = req.body;
    if (!fullName || !age || !gender) {
      return res.status(400).json({ success: false, message: 'Name, age, and gender are required.' });
    }

    const user = await User.findById(req.user._id);
    if (user.savedPassengers.length >= 10) {
      return res.status(400).json({ success: false, message: 'You can save up to 10 passengers.' });
    }

    user.savedPassengers.push({
      fullName: fullName.trim(),
      age: Number(age),
      gender,
      passengerCategory: passengerCategory || 'Adult',
    });
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Passenger saved to profile.',
      savedPassengers: user.savedPassengers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a saved passenger
// @route   DELETE /api/auth/saved-passengers/:passengerId
// @access  Private
const removeSavedPassenger = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.savedPassengers = user.savedPassengers.filter(
      (p) => p._id.toString() !== req.params.passengerId
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Saved passenger removed.',
      savedPassengers: user.savedPassengers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  addSavedPassenger,
  removeSavedPassenger,
};
