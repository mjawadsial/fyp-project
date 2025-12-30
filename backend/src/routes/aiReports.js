const express = require('express');
const router = express.Router();
const { generateReport, getReportById, getReportByListing, getUsageInfo } = require('../controllers/aiReportController');
const { auth } = require('../middleware/auth');

router.post('/generate', auth, generateReport);

router.get('/usage', auth, getUsageInfo);

router.get('/listing/:listingId', auth, getReportByListing);

router.get('/:id', auth, getReportById);

module.exports = router;
