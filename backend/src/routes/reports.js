const express = require('express');
const router = express.Router();
const { reportUser } = require('../controllers/reportController');
const { auth } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

const reportValidation = [
  body('reason')
    .isIn(['spam', 'fake-listings', 'harassment', 'fraud', 'other'])
    .withMessage('Invalid reason'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  handleValidationErrors
];

router.post('/user/:userId', auth, reportValidation, reportUser);

module.exports = router;
