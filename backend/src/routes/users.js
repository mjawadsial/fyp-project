const express = require('express');
const { auth } = require('../middleware/auth');
const { uploadAvatar, handleUploadError } = require('../middleware/upload');
const { updateContactInfo, getUserProfile, getUserReviews, uploadAvatar: uploadAvatarController } = require('../controllers/userController');

const router = express.Router();

// @route   PATCH /api/users/profile/contact
// @desc    Update user contact info and privacy settings
// @access  Private
router.patch('/profile/contact', auth, updateContactInfo);

// @route   GET /api/users/:id
// @desc    Get user profile by ID
// @access  Public
router.get('/:id', getUserProfile);

// @route   GET /api/users/:id/reviews
// @desc    Get user's reviews
// @access  Public
router.get('/:id/reviews', getUserReviews);

// @route   POST /api/users/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', auth, uploadAvatar, handleUploadError, uploadAvatarController);

module.exports = router;
