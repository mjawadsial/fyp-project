const User = require('../models/User');
const { Listing } = require('../models');
const { Review } = require('../models');
const { auth } = require('../middleware/auth');

const updateContactInfo = async (req, res) => {
  try {
    const { email, phone, location, emailPublic, phonePublic } = req.body;
    const userId = req.user.id;

    const updateData = {};
    
    if (email) {
      updateData.email = email;
    }

    if (phone) {
      updateData.phone = phone;
    }

    if (location && location.city) {
      updateData['location.city'] = location.city;
    }

    if (location && location.country) {
      updateData['location.country'] = location.country;
    }
    
    if (emailPublic !== undefined) {
      updateData['contactPrivacy.emailPublic'] = Boolean(emailPublic);
    }

    if (phonePublic !== undefined) {
      updateData['contactPrivacy.phonePublic'] = Boolean(phonePublic);
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Contact information updated successfully',
      user: {
        email: user.email,
        phone: user.phone,
        location: user.location,
        contactPrivacy: user.contactPrivacy
      }
    });

  } catch (error) {
    console.error('Error updating contact info:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -verificationCode -verificationCodeExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user profile'
    });
  }
};

const getUserReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const userListings = await Listing.find({ seller: req.params.id }).select('_id');
    const listingIds = userListings.map(listing => listing._id);

    const reviews = await Review.find({ 
      listing: { $in: listingIds },
      status: 'approved'
    })
      .populate('user', 'name avatar')
      .populate('listing', 'title brand model year images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({ 
      listing: { $in: listingIds },
      status: 'approved'
    });

    const avgRatingResult = await Review.aggregate([
      { $match: { listing: { $in: listingIds }, status: 'approved' } },
      { $group: { _id: null, averageRating: { $avg: '$rating' }, totalReviews: { $sum: 1 } } }
    ]);

    const averageRating = avgRatingResult.length > 0 ? avgRatingResult[0].averageRating : 0;
    const totalReviews = avgRatingResult.length > 0 ? avgRatingResult[0].totalReviews : 0;

    res.json({
      success: true,
      data: {
        reviews,
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user reviews'
    });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No avatar file provided'
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { avatar: req.file.path },
      { new: true, runValidators: true }
    ).select('-password -verificationCode -verificationCodeExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        avatar: user.avatar
      }
    });

  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while uploading avatar'
    });
  }
};

module.exports = {
  updateContactInfo,
  getUserProfile,
  getUserReviews,
  uploadAvatar
};
