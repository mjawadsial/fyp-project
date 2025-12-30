const express = require('express');
const { auth } = require('../middleware/auth');
const { uploadAvatar, handleUploadError } = require('../middleware/upload');
const { updateContactInfo, getUserProfile, getUserReviews, uploadAvatar: uploadAvatarController } = require('../controllers/userController');

const router = express.Router();

router.patch('/profile/contact', auth, updateContactInfo);

router.get('/:id', getUserProfile);

router.get('/:id/reviews', getUserReviews);

router.post('/avatar', auth, uploadAvatar, handleUploadError, uploadAvatarController);

module.exports = router;
