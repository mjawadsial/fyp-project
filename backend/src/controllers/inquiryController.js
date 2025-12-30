const { Inquiry, Listing } = require('../models');

const recordInquiry = async (req, res) => {
  try {
    const { contactMethod, sellerContact } = req.body;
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
        message: 'You cannot inquire about your own listing'
      });
    }

    const existingInquiry = await Inquiry.findOne({
      listing: listingId,
      user: userId
    });

    if (existingInquiry) {
      return res.status(200).json({
        success: true,
        message: 'Inquiry already recorded',
        data: { inquiry: existingInquiry }
      });
    }

    const inquiry = await Inquiry.create({
      listing: listingId,
      user: userId,
      contactMethod,
      sellerContact
    });

    const populatedInquiry = await Inquiry.findById(inquiry._id)
      .populate('user', 'name email')
      .populate('listing', 'title brand model');

    res.status(201).json({
      success: true,
      message: 'Inquiry recorded successfully',
      data: { inquiry: populatedInquiry }
    });
  } catch (error) {
    console.error('Record inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while recording inquiry'
    });
  }
};

const checkInquiry = async (req, res) => {
  try {
    const listingId = req.params.listingId;
    const userId = req.user._id;

    const inquiry = await Inquiry.findOne({
      listing: listingId,
      user: userId
    });

    res.json({
      success: true,
      data: { hasInquired: !!inquiry }
    });
  } catch (error) {
    console.error('Check inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while checking inquiry'
    });
  }
};

module.exports = {
  recordInquiry,
  checkInquiry
};
