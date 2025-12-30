const express = require('express');
const router = express.Router();
const {
  getListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  getUserListings,
  getSellerOtherListings,
  addInquiry,
  getMyListings,
  updateListingStatus,
  markAsSold,
  analyzeListing,
  generateAIReport,
  generateAIPreReport,
  getListingStats,
} = require('../controllers/listingController');
const { auth } = require('../middleware/auth');
const { validateListing } = require('../middleware/validation');
const { uploadCarImages, handleUploadError } = require('../middleware/upload');

router.get('/stats', getListingStats);

router.get('/', getListings);

router.get('/my/listings', auth, getMyListings);

router.get('/:id', getListing);

router.post(
  '/',
  auth,
  uploadCarImages,
  handleUploadError,
  validateListing,
  createListing
);

router.put('/:id', auth, updateListing);

router.patch('/:id/status', auth, updateListingStatus);

router.patch('/:id/mark-sold', auth, markAsSold);

router.delete('/:id', auth, deleteListing);

router.get('/user/:userId', getUserListings);

router.get('/user/:userId/other', getSellerOtherListings);

router.post('/:id/inquiry', auth, addInquiry);

router.post('/:id/analyze', auth, analyzeListing);

router.post('/:id/generate-report', auth, generateAIReport);

router.post('/generate-ai-report', auth, generateAIPreReport);

module.exports = router;
