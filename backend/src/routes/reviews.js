const express = require('express');
const router = express.Router();
const {
  addReview,
  getListingReviews,
  getUserReviews,
  updateReview,
  deleteReview,
  canReviewListing,
  voteOnReview
} = require('../controllers/reviewController');
const { auth } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

const reviewValidation = [
  body('rating')
    .isFloat({ min: 0.5, max: 5 })
    .withMessage('Rating must be between 0.5 and 5')
    .custom((value) => {
      if (value % 0.5 !== 0) {
        throw new Error('Rating must be in 0.5 increments (0.5, 1.0, 1.5, 2.0, etc.)');
      }
      return true;
    }),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Comment is required')
    .isLength({ max: 1000 })
    .withMessage('Comment cannot exceed 1000 characters'),
  handleValidationErrors
];

router.get('/listing/:listingId', getListingReviews);

router.post('/:listingId', auth, reviewValidation, addReview);
router.get('/my-reviews', auth, getUserReviews);
router.get('/can-review/:listingId', auth, canReviewListing);
router.put('/:reviewId', auth, reviewValidation, updateReview);
router.delete('/:reviewId', auth, deleteReview);

router.post('/:reviewId/vote', auth, voteOnReview);

module.exports = router;
