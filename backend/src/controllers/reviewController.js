const { Review, Listing, Inquiry, Notification } = require('../models');

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const listingId = req.params.listingId;
    const userId = req.user._id;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    if (listing.seller.toString() === userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You cannot review your own listing'
      });
    }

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

    const review = await Review.create({
      listing: listingId,
      user: userId,
      rating,
      comment,
      status: 'pending'
    });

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

    // Calculate average rating
    const mongoose = require('mongoose');
    const ratingStats = await Review.aggregate([
      {
        $match: { 
          listing: new mongoose.Types.ObjectId(req.params.listingId), 
          status: 'approved' 
        }
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ]);

    const averageRating = ratingStats.length > 0 ? ratingStats[0].averageRating : 0;
    const totalReviews = ratingStats.length > 0 ? ratingStats[0].totalReviews : 0;

    res.json({
      success: true,
      data: {
        reviews,
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews,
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

const updateReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review'
      });
    }

    review.rating = rating;
    review.comment = comment;
    review.status = 'pending'; // Reset to pending for re-approval
    await review.save();

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'name avatar')
      .populate('listing', 'title brand model');

    res.json({
      success: true,
      message: 'Review updated successfully. It will be visible after admin re-approval.',
      data: { review: populatedReview }
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating review'
    });
  }
};

const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    const listingId = review.listing;
    await Review.findByIdAndDelete(req.params.reviewId);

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

    if (listing.seller.toString() === userId.toString()) {
      return res.json({
        success: true,
        data: { canReview: false, reason: 'Cannot review own listing' }
      });
    }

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

const voteOnReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { voteType } = req.body;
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

    const existingVote = review.votes.find(vote => vote.user.toString() === userId.toString());
    
    if (existingVote) {
      if (existingVote.voteType === voteType) {
        review.votes = review.votes.filter(vote => vote.user.toString() !== userId.toString());
      } else {
        existingVote.voteType = voteType;
      }
    } else {
      review.votes.push({
        user: userId,
        voteType: voteType
      });
    }

    await review.save();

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
  updateReview,
  deleteReview,
  canReviewListing,
  voteOnReview
};
