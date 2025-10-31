const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  uploadAvatar,
  sendVerificationCode,
  verifyCode
} = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const {
  validateUserRegistration,
  validateUserLogin
} = require('../middleware/validation');
const { uploadAvatar: uploadAvatarMiddleware } = require('../utils/cloudinary');

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', validateUserRegistration, register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validateUserLogin, login);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, getMe);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, updateProfile);

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', auth, changePassword);

// @route   POST /api/auth/upload-avatar
// @desc    Upload user avatar
// @access  Private
router.post('/upload-avatar', auth, uploadAvatarMiddleware.single('avatar'), uploadAvatar);

// @route   POST /api/auth/send-verification
// @desc    Send verification code to email
// @access  Public
router.post('/send-verification', sendVerificationCode);

// @route   POST /api/auth/verify-code
// @desc    Verify email with code
// @access  Public
router.post('/verify-code', verifyCode);

module.exports = router;


