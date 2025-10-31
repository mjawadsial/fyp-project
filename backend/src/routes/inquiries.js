const express = require('express');
const router = express.Router();
const { recordInquiry, checkInquiry } = require('../controllers/inquiryController');
const { auth } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

// Validation rules
const inquiryValidation = [
  body('contactMethod')
    .isIn(['email', 'phone'])
    .withMessage('Contact method must be either email or phone'),
  body('sellerContact')
    .notEmpty()
    .withMessage('Seller contact info is required'),
  handleValidationErrors
];

// Protected routes
router.post('/:listingId', auth, inquiryValidation, recordInquiry);
router.get('/:listingId/check', auth, checkInquiry);

module.exports = router;
