const express = require('express');
const router = express.Router();
const { generateReport, getReportById, getReportByListing, getUsageInfo } = require('../controllers/aiReportController');
const { auth } = require('../middleware/auth');

// @route   POST /api/ai-reports/generate
// @desc    Generate AI report for a listing
// @access  Private
router.post('/generate', auth, generateReport);

// @route   GET /api/ai-reports/usage
// @desc    Get user's AI report usage information
// @access  Private
router.get('/usage', auth, getUsageInfo);

// @route   GET /api/ai-reports/listing/:listingId
// @desc    Get AI report by listing ID
// @access  Private
router.get('/listing/:listingId', auth, getReportByListing);

// @route   GET /api/ai-reports/:id
// @desc    Get AI report by ID
// @access  Private
router.get('/:id', auth, getReportById);

module.exports = router;
