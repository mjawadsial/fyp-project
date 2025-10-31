const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage configuration for car images
const carImageStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'car-marketplace/listings',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [
      { width: 1200, height: 900, crop: 'limit' },
      { quality: 'auto' }
    ]
  }
});

// Storage configuration for avatars
const avatarStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'car-marketplace/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [
      { width: 400, height: 400, crop: 'fill', gravity: 'face' },
      { quality: 'auto' }
    ]
  }
});

// Multer upload instances
const uploadCarImage = multer({ 
  storage: carImageStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

const uploadAvatar = multer({ 
  storage: avatarStorage,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2MB limit
  }
});

// Helper function to delete image from Cloudinary
const deleteImage = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
    return true;
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
    return false;
  }
};

// Helper function to extract public ID from Cloudinary URL
const getPublicIdFromUrl = (url) => {
  if (!url) return null;
  const parts = url.split('/');
  const filename = parts[parts.length - 1];
  const publicId = filename.split('.')[0];
  const folder = parts.slice(parts.indexOf('car-marketplace')).slice(0, -1).join('/');
  return `${folder}/${publicId}`;
};

module.exports = {
  cloudinary,
  uploadCarImage,
  uploadAvatar,
  deleteImage,
  getPublicIdFromUrl,
  /**
   * Upload a base64 data URL to Cloudinary and return the secure URL
   */
  async uploadBase64Image(dataUrl, folder = 'car-marketplace/temp') {
    try {
      if (!dataUrl || !dataUrl.startsWith('data:')) return null;
      const res = await cloudinary.uploader.upload(dataUrl, {
        folder,
        resource_type: 'image',
        overwrite: true,
        transformation: [{ quality: 'auto' }]
      });
      return res.secure_url || res.url;
    } catch (err) {
      console.error('Cloudinary base64 upload failed:', err.message);
      return null;
    }
  }
};

