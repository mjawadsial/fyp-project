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

router.post('/register', validateUserRegistration, register);

router.post('/login', validateUserLogin, login);

router.get('/me', auth, getMe);

router.put('/profile', auth, updateProfile);

router.put('/change-password', auth, changePassword);

router.post('/upload-avatar', auth, uploadAvatarMiddleware.single('avatar'), uploadAvatar);

router.post('/send-verification', sendVerificationCode);

router.post('/verify-code', verifyCode);

module.exports = router;
