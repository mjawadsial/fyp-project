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

// @route   GET /api/listings/stats
// @desc    Get listing statistics
// @access  Public
router.get('/stats', getListingStats);

// @route   GET /api/listings
// @desc    Get all listings with filters
// @access  Public
router.get('/', getListings);

// @route   GET /api/listings/my/listings
// @desc    Get current user's listings
// @access  Private
router.get('/my/listings', auth, getMyListings);

// @route   GET /api/listings/:id
// @desc    Get single listing
// @access  Public
router.get('/:id', getListing);

// @route   POST /api/listings
// @desc    Create new listing
// @access  Private
router.post(
  '/',
  auth,
  uploadCarImages,
  handleUploadError,
  validateListing,
  createListing
);

// @route   PUT /api/listings/:id
// @desc    Update listing
// @access  Private
router.put('/:id', auth, updateListing);

// @route   PATCH /api/listings/:id/status
// @desc    Update listing status
// @access  Private
router.patch('/:id/status', auth, updateListingStatus);

// @route   PATCH /api/listings/:id/mark-sold
// @desc    Mark listing as sold
// @access  Private
router.patch('/:id/mark-sold', auth, markAsSold);

// @route   DELETE /api/listings/:id
// @desc    Delete listing
// @access  Private
router.delete('/:id', auth, deleteListing);

// @route   GET /api/listings/user/:userId
// @desc    Get user's listings
// @access  Public
router.get('/user/:userId', getUserListings);

// @route   GET /api/listings/user/:userId/other
// @desc    Get seller's other active listings
// @access  Public
router.get('/user/:userId/other', getSellerOtherListings);

// @route   POST /api/listings/:id/inquiry
// @desc    Add inquiry to listing
// @access  Private
router.post('/:id/inquiry', auth, addInquiry);

// @route   POST /api/listings/:id/analyze
// @desc    Analyze listing with AI for features and odometer
// @access  Private
router.post('/:id/analyze', auth, analyzeListing);

// @route   POST /api/listings/:id/generate-report
// @desc    Generate comprehensive AI report for listing
// @access  Private
router.post('/:id/generate-report', auth, generateAIReport);


// @route   POST /api/listings/generate-ai-report
// @desc    Generate AI report without requiring a listing (pre-listing analysis)
// @access  Private
router.post('/generate-ai-report', auth, generateAIPreReport);

module.exports = router;


