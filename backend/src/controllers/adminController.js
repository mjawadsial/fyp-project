const { Review, User, Listing, Report, Notification, Message } = require('../models');

// @desc    Get all pending reviews
// @route   GET /api/admin/reviews/pending
// @access  Private/Admin
const getPendingReviews = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reviews = await Review.find({ status: 'pending' })
      .populate('user', 'name email avatar')
      .populate('listing', 'title brand model year seller')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({ status: 'pending' });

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
    console.error('Get pending reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching pending reviews'
    });
  }
};

// @desc    Approve a review
// @route   PUT /api/admin/reviews/:reviewId/approve
// @access  Private/Admin
const approveReview = async (req, res) => {
  try {
    const { adminNote } = req.body;
    
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    review.status = 'approved';
    if (adminNote) review.adminNote = adminNote;
    await review.save();

    // Recalculate listing ratings
    await Review.calcAverageRating(review.listing);

    // Create notification for the reviewer
    await Notification.create({
      user: review.user,
      type: 'review_approved',
      title: 'Review Approved',
      message: 'Your review has been approved and is now visible on the listing.',
      relatedData: {
        listingId: review.listing,
        reviewId: review._id
      }
    });

    // Create notification for the seller
    const listing = await Listing.findById(review.listing);
    if (listing) {
      await Notification.create({
        user: listing.seller,
        type: 'review_approved',
        title: 'Review Approved',
        message: 'A review for your listing has been approved and is now visible.',
        relatedData: {
          listingId: review.listing,
          reviewId: review._id
        }
      });
    }

    res.json({
      success: true,
      message: 'Review approved successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Approve review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while approving review'
    });
  }
};

// @desc    Reject a review
// @route   PUT /api/admin/reviews/:reviewId/reject
// @access  Private/Admin
const rejectReview = async (req, res) => {
  try {
    const { adminNote } = req.body;
    
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    review.status = 'rejected';
    if (adminNote) review.adminNote = adminNote;
    await review.save();

    // Create notification for the reviewer
    await Notification.create({
      user: review.user,
      type: 'review_rejected',
      title: 'Review Rejected',
      message: 'Your review has been rejected and will not be displayed.',
      relatedData: {
        listingId: review.listing,
        reviewId: review._id
      }
    });

    res.json({
      success: true,
      message: 'Review rejected successfully',
      data: { review }
    });
  } catch (error) {
    console.error('Reject review error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while rejecting review'
    });
  }
};

// @desc    Get all users with pagination
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = {};
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// @desc    Get all listings (including draft/sold)
// @route   GET /api/admin/listings
// @access  Private/Admin
const getAllListings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search) {
      filter.$text = { $search: search };
    }

    const listings = await Listing.find(filter)
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Listing.countDocuments(filter);

    res.json({
      success: true,
      data: {
        listings,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total
        }
      }
    });
  } catch (error) {
    console.error('Get all listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching listings'
    });
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:userId
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting other admins
    if (user.role === 'admin' && user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete another admin account'
      });
    }

    // Delete user's listings
    await Listing.deleteMany({ seller: user._id });

    // Delete user's reviews
    await Review.deleteMany({ user: user._id });

    // Delete user
    await User.findByIdAndDelete(req.params.userId);

    res.json({
      success: true,
      message: 'User and related data deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
};

// @desc    Delete listing (admin)
// @route   DELETE /api/admin/listings/:listingId
// @access  Private/Admin
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Delete reviews for this listing
    await Review.deleteMany({ listing: listing._id });

    // Delete listing
    await Listing.findByIdAndDelete(req.params.listingId);

    // Update seller stats
    await User.findByIdAndUpdate(listing.seller, {
      $inc: { 'stats.activeListings': -1 }
    });

    res.json({
      success: true,
      message: 'Listing and related reviews deleted successfully'
    });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting listing'
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalListings = await Listing.countDocuments();
    const activeListings = await Listing.countDocuments({ status: 'active' });
    const soldListings = await Listing.countDocuments({ status: 'sold' });
    const pendingReviews = await Review.countDocuments({ status: 'pending' });
    const approvedReviews = await Review.countDocuments({ status: 'approved' });
    const totalReviews = await Review.countDocuments();

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers
        },
        listings: {
          total: totalListings,
          active: activeListings,
          sold: soldListings
        },
        reviews: {
          total: totalReviews,
          pending: pendingReviews,
          approved: approvedReviews
        }
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching statistics'
    });
  }
};

// @desc    Get all reports with pagination
// @route   GET /api/admin/reports
// @access  Private/Admin
const getAllReports = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }

    const reports = await Report.find(filter)
      .populate('reportedUser', 'name email')
      .populate('reportedBy', 'name email')
      .populate('resolvedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Report.countDocuments(filter);

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total
        }
      }
    });
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reports'
    });
  }
};

// @desc    Update report status
// @route   PUT /api/admin/reports/:reportId
// @access  Private/Admin
const updateReportStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    
    const report = await Report.findById(req.params.reportId);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.status = status;
    if (adminNote) report.adminNote = adminNote;
    report.resolvedBy = req.user._id;
    report.resolvedAt = new Date();
    await report.save();

    res.json({
      success: true,
      message: 'Report status updated successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Update report status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating report status'
    });
  }
};

// @desc    Update user tier and verification status
// @route   PUT /api/admin/users/:userId
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { subscriptionTier, isVerified, role } = req.body;
    
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent demoting other admins
    if (user.role === 'admin' && role !== 'admin' && user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Cannot demote another admin account'
      });
    }

    const updateData = {};
    if (subscriptionTier) {
      // Normalize 'pro' to 'premium'
      const normalizedTier = subscriptionTier === 'pro' ? 'premium' : subscriptionTier;
      const tierChanged = normalizedTier !== user.subscriptionTier;
      
      updateData.subscriptionTier = normalizedTier;
      
      // When tier is set/changed, ALWAYS reset expiration to 30 days from now and reset counters
      const now = new Date();
      
      if (normalizedTier !== 'free') {
        // For paid tiers: set expiration to 30 days from now
        const expirationDate = new Date(now);
        expirationDate.setDate(expirationDate.getDate() + 30); // 30 days from now
        updateData.subscriptionExpiresAt = expirationDate;
        updateData.subscriptionTierChangedAt = now; // Always update tier change date
        
        // Reset monthly counter for paid tiers (will be handled after update)
      } else {
        // For free tier: clear expiration
        updateData.subscriptionExpiresAt = null;
        if (tierChanged) {
          updateData.subscriptionTierChangedAt = now;
        }
      }
    }
    if (typeof isVerified === 'boolean') updateData.isVerified = isVerified;
    if (role) updateData.role = role;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    // Reset counters when tier is set/changed (for paid tiers)
    if (subscriptionTier) {
      const normalizedTier = subscriptionTier === 'pro' ? 'premium' : subscriptionTier;
      const now = new Date();
      
      if (['basic', 'standard', 'premium', 'ultimate'].includes(normalizedTier)) {
        // Always reset monthly counter when tier is set (even if same tier)
        updatedUser.aiReportUsage.monthlyCount = 0;
        updatedUser.aiReportUsage.lastMonthlyReset = now;
        await updatedUser.save();
        console.log(`Reset counters for ${normalizedTier} tier user. Expiration set to:`, updatedUser.subscriptionExpiresAt);
      }
    }

    // Create notification for tier change
    if (subscriptionTier && subscriptionTier !== user.subscriptionTier) {
      await Notification.create({
        user: user._id,
        type: subscriptionTier === 'free' ? 'tier_downgraded' : 'tier_upgraded',
        title: `Subscription ${subscriptionTier === 'free' ? 'Downgraded' : 'Upgraded'}`,
        message: `Your subscription has been ${subscriptionTier === 'free' ? 'downgraded to Free' : `upgraded to ${subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)}`} tier.`
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user'
    });
  }
};

// @desc    Send message to user
// @route   POST /api/admin/messages
// @access  Private/Admin
const sendMessage = async (req, res) => {
  try {
    const { to, subject, content, priority = 'normal' } = req.body;
    
    const message = await Message.create({
      from: req.user._id,
      to,
      subject,
      content,
      priority
    });

    // Create notification for the recipient
    await Notification.create({
      user: to,
      type: 'admin_message',
      title: 'New Message from Admin',
      message: subject,
      relatedData: {
        adminId: req.user._id
      }
    });

    res.json({
      success: true,
      message: 'Message sent successfully',
      data: { message }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending message'
    });
  }
};

// @desc    Get all notifications for admin
// @route   GET /api/admin/notifications
// @access  Private/Admin
const getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = {};
    if (unreadOnly === 'true') {
      filter.isRead = false;
    }

    const notifications = await Notification.find(filter)
      .populate('user', 'name email')
      .populate('relatedData.listingId', 'title')
      .populate('relatedData.reviewId', 'rating comment')
      .populate('relatedData.adminId', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(filter);
    const unreadCount = await Notification.countDocuments({ isRead: false });

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total
        }
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching notifications'
    });
  }
};

// @desc    Get user messages
// @route   GET /api/admin/messages/:userId
// @access  Private/Admin
const getUserMessages = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await Message.find({
      $or: [
        { from: req.params.userId, to: req.user._id },
        { from: req.user._id, to: req.params.userId }
      ]
    })
      .populate('from', 'name email role')
      .populate('to', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Message.countDocuments({
      $or: [
        { from: req.params.userId, to: req.user._id },
        { from: req.user._id, to: req.params.userId }
      ]
    });

    res.json({
      success: true,
      data: {
        messages,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total
        }
      }
    });
  } catch (error) {
    console.error('Get user messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching messages'
    });
  }
};

module.exports = {
  getPendingReviews,
  approveReview,
  rejectReview,
  getAllUsers,
  getAllListings,
  deleteUser,
  deleteListing,
  getStats,
  getAllReports,
  updateReportStatus,
  updateUser,
  sendMessage,
  getNotifications,
  getUserMessages
};

