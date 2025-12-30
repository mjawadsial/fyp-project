const { uploadCarImage } = require('../utils/cloudinary');

const uploadSingle = uploadCarImage.single('image');

const uploadMultiple = uploadCarImage.array('images', 6);

const uploadExterior = uploadCarImage.fields([
  { name: 'front', maxCount: 1 },
  { name: 'back', maxCount: 1 },
  { name: 'left', maxCount: 1 },
  { name: 'right', maxCount: 1 }
]);

const uploadInterior = uploadCarImage.fields([
  { name: 'frontToBack', maxCount: 1 },
  { name: 'backToFront', maxCount: 1 }
]);

const uploadCarImages = uploadCarImage.fields([
  { name: 'front', maxCount: 1 },
  { name: 'back', maxCount: 1 },
  { name: 'left', maxCount: 1 },
  { name: 'right', maxCount: 1 },
  { name: 'frontToBack', maxCount: 1 },
  { name: 'backToFront', maxCount: 1 },
  { name: 'dashboard', maxCount: 1 }
]);

const uploadAvatar = uploadCarImage.single('avatar');

const handleUploadError = (error, req, res, next) => {
  const multer = require('multer');
  
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum 6 files allowed.'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field name for file upload.'
      });
    }
  }
  
  if (error && error.message) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  uploadExterior,
  uploadInterior,
  uploadCarImages,
  uploadAvatar,
  handleUploadError
};
