const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { uploadCarImages } = require('../middleware/upload');

/**
 * Temporary upload endpoint for AI report generation
 * Uploads images to Cloudinary and returns URLs
 */
router.post('/temp', auth, uploadCarImages, async (req, res) => {
  try {
    const images = {
      exterior: {},
      interior: {},
      dashboard: null
    };

    // Process exterior images
    if (req.files) {
      if (req.files.front) images.exterior.front = req.files.front[0].path;
      if (req.files.back) images.exterior.back = req.files.back[0].path;
      if (req.files.left) images.exterior.left = req.files.left[0].path;
      if (req.files.right) images.exterior.right = req.files.right[0].path;
      
      // Process interior images
      if (req.files.frontToBack) images.interior.frontToBack = req.files.frontToBack[0].path;
      if (req.files.backToFront) images.interior.backToFront = req.files.backToFront[0].path;
      
      // Process dashboard image
      if (req.files.dashboard) images.dashboard = req.files.dashboard[0].path;
    }

    res.json({
      success: true,
      message: 'Images uploaded successfully',
      data: images
    });
  } catch (error) {
    console.error('Temporary upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while uploading images',
      error: error.message
    });
  }
});

module.exports = router;

