const express = require('express');
const router = express.Router();
const {
  getListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  getUserListings,
  addInquiry
} = require('../controllers/listingController');
const { auth } = require('../middleware/auth');
const { validateListing } = require('../middleware/validation');
const { uploadExterior, uploadInterior, handleUploadError } = require('../middleware/upload');

// @route   GET /api/listings
// @desc    Get all listings with filters
// @access  Public
router.get('/', getListings);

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
  uploadExterior,
  uploadInterior,
  handleUploadError,
  validateListing,
  createListing
);

// @route   PUT /api/listings/:id
// @desc    Update listing
// @access  Private
router.put('/:id', auth, updateListing);

// @route   DELETE /api/listings/:id
// @desc    Delete listing
// @access  Private
router.delete('/:id', auth, deleteListing);

// @route   GET /api/listings/user/:userId
// @desc    Get user's listings
// @access  Public
router.get('/user/:userId', getUserListings);

// @route   POST /api/listings/:id/inquiry
// @desc    Add inquiry to listing
// @access  Private
router.post('/:id/inquiry', auth, addInquiry);

module.exports = router;

