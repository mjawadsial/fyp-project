const { Review, Listing, Inquiry, Notification } = require('../models');

// @desc    Add review for a listing
// @route   POST /api/reviews/:listingId
// @access  Private
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const listingId = req.params.listingId;
    const userId = req.user._id;

    // Check if listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user has inquired about this listing
    const inquiry = await Inquiry.findOne({
      listing: listingId,
      user: userId
    });

    if (!inquiry) {
      return res.status(403).json({
        success: false,
        message: 'You must inquire about this listing before leaving a review'
      });
    }

    // Check if user is the seller
    if (listing.seller.toString() === userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You cannot review your own listing'
      });
    }

    // Check if user has already reviewed this listing
    const existingReview = await Review.findOne({
      listing: listingId,
      user: userId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this listing'
      });
    }

    // Create review
    const review = await Review.create({
      listing: listingId,
      user: userId,
      rating,
      comment,
      status: 'pending'
    });

    // Create notification for the seller
    await Notification.create({
      user: listing.seller,
      type: 'review_received',
      title: 'New Review Received',
      message: `A new review has been submitted for your listing "${listing.title}". It's pending admin approval.`,
      relatedData: {
        listingId: listing._id,
        reviewId: review._id
      }
    });

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'name avatar')
      .populate('listing', 'title brand model');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. It will be visible after admin approval.',
      data: { review: populatedReview }
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding review'
    });
  }
};

// @desc    Get all approved reviews for a listing
// @route   GET /api/reviews/listing/:listingId
// @access  Public
const getListingReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({
      listing: req.params.listingId,
      status: 'approved'
    })
      .populate('user', 'name avatar location')
      .populate('votes.user', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({
      listing: req.params.listingId,
      status: 'approved'
    });

    res.json({
      success: true,
      data: {
        reviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total
        }
      }
    });
  } catch (error) {
    console.error('Get listing reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reviews'
    });
  }
};

// @desc    Get user's own reviews
// @route   GET /api/reviews/my-reviews
// @access  Private
const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('listing', 'title brand model year images')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { reviews }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user reviews'
    });
  }
};

// @desc    Delete user's own review
// @route   DELETE /api/reviews/:reviewId
// @access  Private
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if user owns the review
    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    const listingId = review.listing;
    await review.remove();

    // Recalculate ratings
    await Review.calcAverageRating(listingId);

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting review'
    });
  }
};

// @desc    Check if user can review a listing
// @route   GET /api/reviews/can-review/:listingId
// @access  Private
const canReviewListing = async (req, res) => {
  try {
    const listingId = req.params.listingId;
    const userId = req.user._id;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user is the seller
    if (listing.seller.toString() === userId.toString()) {
      return res.json({
        success: true,
        data: { canReview: false, reason: 'Cannot review own listing' }
      });
    }

    // Check if user has inquired
    const inquiry = await Inquiry.findOne({
      listing: listingId,
      user: userId
    });

    if (!inquiry) {
      return res.json({
        success: true,
        data: { canReview: false, reason: 'Must inquire before reviewing' }
      });
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      listing: listingId,
      user: userId
    });

    if (existingReview) {
      return res.json({
        success: true,
        data: { 
          canReview: false, 
          reason: 'Already reviewed',
          existingReview
        }
      });
    }

    res.json({
      success: true,
      data: { canReview: true }
    });
  } catch (error) {
    console.error('Can review listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Vote on a review
// @route   POST /api/reviews/:reviewId/vote
// @access  Private
const voteOnReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { voteType } = req.body; // 'upvote' or 'downvote'
    const userId = req.user._id;

    if (!['upvote', 'downvote'].includes(voteType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid vote type. Must be "upvote" or "downvote"'
      });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Check if user already voted
    const existingVote = review.votes.find(vote => vote.user.toString() === userId.toString());
    
    if (existingVote) {
      // User already voted, update or remove vote
      if (existingVote.voteType === voteType) {
        // Same vote type, remove the vote
        review.votes = review.votes.filter(vote => vote.user.toString() !== userId.toString());
      } else {
        // Different vote type, update the vote
        existingVote.voteType = voteType;
      }
    } else {
      // New vote
      review.votes.push({
        user: userId,
        voteType: voteType
      });
    }

    await review.save();

    // Calculate upvotes and downvotes
    const upvotes = review.votes.filter(vote => vote.voteType === 'upvote').length;
    const downvotes = review.votes.filter(vote => vote.voteType === 'downvote').length;
    const userVote = review.votes.find(vote => vote.user.toString() === userId.toString())?.voteType || null;

    res.json({
      success: true,
      message: 'Vote recorded successfully',
      data: {
        upvotes,
        downvotes,
        userVote
      }
    });
  } catch (error) {
    console.error('Vote on review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while voting on review'
    });
  }
};

module.exports = {
  addReview,
  getListingReviews,
  getUserReviews,
  deleteReview,
  canReviewListing,
  voteOnReview
};

