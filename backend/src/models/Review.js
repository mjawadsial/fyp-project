const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: [true, 'Listing reference is required']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [0.5, 'Rating must be at least 0.5'],
    max: [5, 'Rating cannot exceed 5'],
    validate: {
      validator: function(value) {
        // Allow only 0.5 increments (0.5, 1.0, 1.5, 2.0, etc.)
        return value % 0.5 === 0;
      },
      message: 'Rating must be in 0.5 increments (0.5, 1.0, 1.5, 2.0, etc.)'
    }
  },
  comment: {
    type: String,
    required: [true, 'Comment is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  adminNote: {
    type: String,
    default: ''
  },
  votes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    voteType: {
      type: String,
      enum: ['upvote', 'downvote'],
      required: true
    }
  }]
}, {
  timestamps: true
});

// Compound index: user can only review a listing once
reviewSchema.index({ listing: 1, user: 1 }, { unique: true });

// Index for filtering by status
reviewSchema.index({ status: 1 });

// Index for listing reviews
reviewSchema.index({ listing: 1, status: 1 });

// Static method to calculate average rating for a listing
reviewSchema.statics.calcAverageRating = async function(listingId) {
  const stats = await this.aggregate([
    {
      $match: { listing: listingId, status: 'approved' }
    },
    {
      $group: {
        _id: '$listing',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await mongoose.model('Listing').findByIdAndUpdate(listingId, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      totalReviews: stats[0].totalReviews
    });
  } else {
    await mongoose.model('Listing').findByIdAndUpdate(listingId, {
      averageRating: 0,
      totalReviews: 0
    });
  }
};

// Update listing ratings after save
reviewSchema.post('save', async function() {
  await this.constructor.calcAverageRating(this.listing);
});

// Update listing ratings after remove
reviewSchema.post('remove', async function() {
  await this.constructor.calcAverageRating(this.listing);
});

module.exports = mongoose.model('Review', reviewSchema);

