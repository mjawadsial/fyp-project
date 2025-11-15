const { Listing, User, Review, AIReport } = require('../models');
const visionService = require('../services/visionService');
const priceScrapingService = require('../services/priceScrapingService');
const aiReportService = require('../services/aiReportService');
const typoCorrectionService = require('../services/typoCorrectionService');
const aiReportUsageService = require('../services/aiReportUsageService');
const { deleteImage, getPublicIdFromUrl } = require('../utils/cloudinary');

// Helper function to process images with AI
async function processImagesWithAI(listingId, images) {
  try {
    const detectedFeatures = [];
    let odometerReading = { detected: null, confidence: null, source: 'none' };

    // Process exterior images for feature detection
    if (images.exterior) {
      const exteriorImages = Object.values(images.exterior).filter(img => img);
      
      for (const imageUrl of exteriorImages) {
        try {
          const features = await visionService.detectVehicleFeatures(imageUrl);
          detectedFeatures.push(...features);
        } catch (error) {
          console.error('Error processing exterior image:', error);
        }
      }
    }

    // Process dashboard image for odometer reading (priority)
    if (images.dashboard) {
      try {
        const odometer = await visionService.extractOdometerReading(images.dashboard);
        if (odometer.detected && odometer.confidence > 0.5) {
          odometerReading = odometer;
        }
      } catch (error) {
        console.error('Error processing dashboard image:', error);
      }
    }

    // Process interior images for odometer reading (fallback)
    if (!odometerReading.detected && images.interior) {
      const interiorImages = Object.values(images.interior).filter(img => img);
      
      for (const imageUrl of interiorImages) {
        try {
          const odometer = await visionService.extractOdometerReading(imageUrl);
          if (odometer.detected && odometer.confidence > 0.5) {
            odometerReading = odometer;
            break; // Use the first good reading
          }
        } catch (error) {
          console.error('Error processing interior image:', error);
        }
      }
    }

    // Remove duplicate features
    const uniqueFeatures = detectedFeatures.filter((feature, index, self) =>
      index === self.findIndex(f => f.name === feature.name)
    );

    // Update the listing with AI results
    await Listing.findByIdAndUpdate(listingId, {
      'aiData.detectedFeatures': uniqueFeatures,
      'odometerReading': odometerReading,
      'hasAIReport': true,
      'analysisTimestamp': new Date()
    });

    return {
      detectedFeatures: uniqueFeatures,
      odometerReading: odometerReading
    };
  } catch (error) {
    console.error('Error in processImagesWithAI:', error);
    throw error;
  }
}

// @desc    Get all listings with filters
// @route   GET /api/listings
// @access  Public
const getListings = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      brand,
      model,
      year,
      fuelType,
      transmission,
      minPrice,
      maxPrice,
      city,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { status: 'active' };

    if (search) {
      filter.$text = { $search: search };
    }

    if (brand) filter.brand = new RegExp(brand, 'i');
    if (model) filter.model = new RegExp(model, 'i');
    if (year) filter.year = parseInt(year);
    if (fuelType) filter.fuelType = fuelType;
    if (transmission) filter.transmission = transmission;
    if (city) filter['location.city'] = new RegExp(city, 'i');

    if (minPrice || maxPrice) {
      filter.askingPrice = {};
      if (minPrice) filter.askingPrice.$gte = parseInt(minPrice);
      if (maxPrice) filter.askingPrice.$lte = parseInt(maxPrice);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const listings = await Listing.find(filter)
      .populate('seller', 'name email phone location avatar')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Listing.countDocuments(filter);

    // Transform MongoDB _id to id for frontend consistency
    const transformedListings = listings.map(listing => ({
      ...listing.toObject(),
      id: listing._id.toString()
    }));

    res.json({
      success: true,
      data: {
        listings: transformedListings,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching listings'
    });
  }
};

// @desc    Get single listing
// @route   GET /api/listings/:id
// @access  Public
const getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('seller', 'name email phone location stats avatar contactPrivacy')
      .populate('inquiries.user', 'name email phone');

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Increment view count
    await listing.incrementViews();

    // Transform MongoDB _id to id for frontend consistency
    const transformedListing = {
      ...listing.toObject(),
      id: listing._id.toString()
    };

    res.json({
      success: true,
      data: { listing: transformedListing }
    });
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching listing'
    });
  }
};

// @desc    Create new listing
// @route   POST /api/listings
// @access  Private
const createListing = async (req, res) => {
  try {
    // Debug: Log the request body to see what we're receiving
    console.log('Request body:', req.body);
    console.log('Request files:', req.files);

    // Correct typos in car data
    const { correctedData, corrections } = typoCorrectionService.correctTypos({
      brand: req.body.brand,
      model: req.body.model,
      color: req.body.color
    });
    
    if (corrections.length > 0) {
      console.log('Typos corrected during listing creation:', corrections);
    }

    // Handle nested location data from FormData
    let location = {};
    if (req.body.location) {
      // If location comes as nested object
      location = req.body.location;
    } else {
      // If location comes as separate fields (FormData format)
      location = {
        city: req.body['location[city]'] || req.body.city,
        country: req.body['location[country]'] || req.body.country || 'Pakistan',
        coordinates: {
          lat: parseFloat(req.body['location[coordinates][lat]']) || 0,
          lng: parseFloat(req.body['location[coordinates][lng]']) || 0
        }
      };
    }

    const listingData = {
      ...req.body,
      brand: correctedData.brand,
      model: correctedData.model,
      color: correctedData.color,
      location: location,
      seller: req.user._id,
      images: {
        exterior: {
          front: req.files?.front?.[0]?.path || null,
          back: req.files?.back?.[0]?.path || null,
          left: req.files?.left?.[0]?.path || null,
          right: req.files?.right?.[0]?.path || null
        },
        interior: {
          frontToBack: req.files?.frontToBack?.[0]?.path || null,
          backToFront: req.files?.backToFront?.[0]?.path || null
        },
        dashboard: req.files?.dashboard?.[0]?.path || null
      }
    };

    // Don't set AI price data during listing creation - only set when AI report is actually generated
    // This prevents false AI price display on listings without reports

    // Initialize odometer reading
    listingData.odometerReading = {
      detected: null,
      confidence: null,
      source: 'none'
    };

    // Ensure obdData is properly set
    if (!listingData.obdData) {
      listingData.obdData = null;
    }

    // Handle AI report - either save new report or link existing one
    let aiReportId = null;
    
    if (req.body.aiReportId) {
      // Existing report ID provided - just link it
      listingData.aiReportId = req.body.aiReportId;
      listingData.hasAIReport = true;
      aiReportId = req.body.aiReportId;
    } else if (req.body.aiReportData) {
      // Pre-listing report data provided - save it now
      try {
        const { AIReport } = require('../models');
        // Parse JSON string if it's a string (FormData sends JSON as string)
        let aiReportData = req.body.aiReportData;
        if (typeof aiReportData === 'string') {
          try {
            aiReportData = JSON.parse(aiReportData);
          } catch (parseError) {
            console.error('Error parsing aiReportData JSON:', parseError);
            throw new Error('Invalid AI report data format');
          }
        }
        
        const aiReportPayload = {
          listing: null, // Will be set after listing creation
          generatedBy: req.user._id,
          generationType: 'pre-listing',
          ...aiReportData
        };
        
        const savedReport = await AIReport.create(aiReportPayload);
        aiReportId = savedReport._id;
        listingData.aiReportId = aiReportId;
        listingData.hasAIReport = true;
        console.log('Pre-listing AI report saved:', aiReportId);
      } catch (error) {
        console.error('Error saving pre-listing AI report:', error);
        // Don't fail listing creation if report save fails
      }
    }

    console.log('Creating listing with data:', JSON.stringify(listingData, null, 2));
    const listing = await Listing.create(listingData);
    console.log('Listing created successfully:', listing._id);

    // Link AI report to listing if we have one
    if (aiReportId) {
      try {
        const { AIReport } = require('../models');
        await AIReport.findByIdAndUpdate(aiReportId, {
          listing: listing._id,
          generationType: 'post-listing' // Update to post-listing since listing now exists
        });
        console.log('AI report linked to listing:', aiReportId);
      } catch (error) {
        console.error('Error linking AI report to listing:', error);
        // Don't fail the listing creation if AI report linking fails
      }
    }

    // Process images with AI asynchronously (don't block response)
    processImagesWithAI(listing._id, listingData.images).catch(error => {
      console.error('AI processing error:', error);
    });

    // Update user stats
    try {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { 
          'stats.totalListings': 1,
          'stats.activeListings': 1
        }
      });
      console.log('User stats updated successfully');
    } catch (userUpdateError) {
      console.error('Error updating user stats:', userUpdateError);
      // Don't fail the listing creation if user stats update fails
    }

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      data: { listing }
    });
  } catch (error) {
    console.error('Create listing error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Server error while creating listing',
      error: error.message
    });
  }
};

// @desc    Update listing (restricted fields only)
// @route   PUT /api/listings/:id
// @access  Private
const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user owns the listing
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this listing'
      });
    }

    // Only allow specific fields to be updated to prevent fraud
    // Brand, Model, Year, Mileage, Fuel Type, Transmission, Images, OBD-II data, and AI Report cannot be changed
    const allowedFields = {
      title: req.body.title,
      description: req.body.description,
      color: req.body.color,
      askingPrice: req.body.askingPrice,
      reasonForPriceDifference: req.body.reasonForPriceDifference,
      videoLink: req.body.videoLink,
      location: req.body.location,
      status: req.body.status
    };

    // Remove undefined fields
    Object.keys(allowedFields).forEach(key => {
      if (allowedFields[key] === undefined) {
        delete allowedFields[key];
      }
    });

    // Validate required fields if they're being updated
    if (allowedFields.title !== undefined && (!allowedFields.title || allowedFields.title.trim().length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    if (allowedFields.askingPrice !== undefined && (!allowedFields.askingPrice || allowedFields.askingPrice < 10000)) {
      return res.status(400).json({
        success: false,
        message: 'Asking price must be at least 10,000 PKR'
      });
    }

    if (allowedFields.description !== undefined && (!allowedFields.description || allowedFields.description.trim().length < 20)) {
      return res.status(400).json({
        success: false,
        message: 'Description must be at least 20 characters long'
      });
    }

    if (allowedFields.location !== undefined && (!allowedFields.location.city || allowedFields.location.city.trim().length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'City is required'
      });
    }

    if (allowedFields.status !== undefined && !['active', 'unlisted', 'sold', 'draft', 'pending'].includes(allowedFields.status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      allowedFields,
      { new: true, runValidators: true }
    ).populate('seller', 'name email phone location');

    res.json({
      success: true,
      message: 'Listing updated successfully',
      data: { listing: updatedListing }
    });
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating listing'
    });
  }
};

// @desc    Delete listing
// @route   DELETE /api/listings/:id
// @access  Private
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user owns the listing
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing'
      });
    }

    // Delete associated reviews first
    await Review.deleteMany({ listing: listing._id });

    // Delete associated AI report if it exists
    await AIReport.deleteMany({ listing: listing._id });

    // Collect Cloudinary image public IDs
    const imageUrls = [
      listing.images?.dashboard,
      ...Object.values(listing.images?.exterior || {}),
      ...Object.values(listing.images?.interior || {})
    ].filter(Boolean);

    const cloudinaryPublicIds = imageUrls
      .map(url => (typeof url === 'string' && url.includes('res.cloudinary.com') ? getPublicIdFromUrl(url) : null))
      .filter(Boolean);

    if (cloudinaryPublicIds.length > 0) {
      const deletionResults = await Promise.allSettled(
        cloudinaryPublicIds.map(publicId => deleteImage(publicId))
      );

      deletionResults.forEach((result, index) => {
        if (result.status === 'rejected' || result.value === false) {
          console.error(`Failed to delete Cloudinary asset: ${cloudinaryPublicIds[index]}`, result.reason || '');
        }
      });
    }

    // Delete the listing
    await Listing.findByIdAndDelete(req.params.id);

    // Update user stats based on listing status
    const updateStats = {};
    if (listing.status === 'active') {
      updateStats['stats.activeListings'] = -1;
    } else if (listing.status === 'unlisted') {
      updateStats['stats.unlistedListings'] = -1;
    } else if (listing.status === 'sold') {
      updateStats['stats.soldCars'] = -1;
    }
    
    // Always decrement total listings
    updateStats['stats.totalListings'] = -1;

    if (Object.keys(updateStats).length > 0) {
      await User.findByIdAndUpdate(req.user._id, { $inc: updateStats });
    }

    res.json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting listing'
    });
  }
};

// @desc    Get user's listings
// @route   GET /api/listings/user/:userId
// @access  Public
const getUserListings = async (req, res) => {
  try {
    const { page = 1, limit = 12, status = 'active' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { seller: req.params.userId };
    if (status !== 'all') {
      filter.status = status;
    }

    const listings = await Listing.find(filter)
      .populate('seller', 'name email phone location')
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
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user listings'
    });
  }
};

// @desc    Get seller's other active listings
// @route   GET /api/listings/user/:userId/other
// @access  Public
const getSellerOtherListings = async (req, res) => {
  try {
    const { exclude, limit = 3 } = req.query;
    const filter = { 
      seller: req.params.userId, 
      status: 'active' 
    };
    
    if (exclude) {
      filter._id = { $ne: exclude };
    }

    const listings = await Listing.find(filter)
      .select('title brand model year askingPrice images status createdAt')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { listings }
    });
  } catch (error) {
    console.error('Get seller other listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching seller listings'
    });
  }
};

// @desc    Add inquiry to listing
// @route   POST /api/listings/:id/inquiry
// @access  Private
const addInquiry = async (req, res) => {
  try {
    const { message, contactMethod } = req.body;

    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    await listing.addInquiry(req.user._id, message, contactMethod);

    res.json({
      success: true,
      message: 'Inquiry sent successfully'
    });
  } catch (error) {
    console.error('Add inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending inquiry'
    });
  }
};

// @desc    Get current user's listings
// @route   GET /api/listings/my-listings
// @access  Private
const getMyListings = async (req, res) => {
  try {
    const { page = 1, limit = 12, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { seller: req.user._id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const listings = await Listing.find(filter)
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
    console.error('Get my listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user listings'
    });
  }
};

// @desc    Update listing status
// @route   PATCH /api/listings/:id/status
// @access  Private
const updateListingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['active', 'sold', 'unlisted', 'draft', 'pending'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user owns the listing
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this listing'
      });
    }

    const oldStatus = listing.status;
    listing.status = status;
    await listing.save();

    // Update user stats based on status changes
    const updateStats = {};
    
    // Handle active listings count
    if (oldStatus === 'active' && status !== 'active') {
      updateStats['stats.activeListings'] = -1;
    } else if (oldStatus !== 'active' && status === 'active') {
      updateStats['stats.activeListings'] = 1;
    }
    
    // Handle unlisted listings count
    if (oldStatus === 'unlisted' && status !== 'unlisted') {
      updateStats['stats.unlistedListings'] = -1;
    } else if (oldStatus !== 'unlisted' && status === 'unlisted') {
      updateStats['stats.unlistedListings'] = 1;
    }
    
    // Handle sold cars count
    if (oldStatus !== 'sold' && status === 'sold') {
      updateStats['stats.soldCars'] = 1;
    } else if (oldStatus === 'sold' && status !== 'sold') {
      updateStats['stats.soldCars'] = -1;
    }

    // Apply all stat updates
    if (Object.keys(updateStats).length > 0) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: updateStats
      });
    }

    res.json({
      success: true,
      message: 'Listing status updated successfully',
      data: { listing }
    });
  } catch (error) {
    console.error('Update listing status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating listing status'
    });
  }
};

// @desc    Process images with AI for feature detection and odometer reading
// @route   POST /api/listings/:id/analyze
// @access  Private
const analyzeListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user owns the listing
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to analyze this listing'
      });
    }

    // Process images with AI
    const aiResults = await processImagesWithAI(listing._id, listing.images);
    
    res.json({
      success: true,
      message: 'Listing analysis completed',
      data: aiResults
    });
  } catch (error) {
    console.error('Analyze listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while analyzing listing'
    });
  }
};

// @desc    Generate AI report for listing
// @route   POST /api/listings/:id/generate-report
// @access  Private
const generateAIReport = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check AI report usage limits
    const usageCheck = await aiReportUsageService.checkUsageLimit(req.user._id);
    
    if (!usageCheck.canGenerate) {
      return res.status(403).json({
        success: false,
        message: usageCheck.reason,
        requiresSubscription: true,
        redirectToPricing: true,
        usageInfo: {
          tier: usageCheck.tier,
          limit: usageCheck.limit,
          used: usageCheck.used,
          resetDate: usageCheck.resetDate
        }
      });
    }

    // Get the listing
    const listing = await Listing.findById(id).populate('seller', 'name email phone');
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user owns the listing
    if (listing.seller._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to generate report for this listing'
      });
    }

    // Check if listing has required data
    if (!listing.brand || !listing.model || !listing.year) {
      return res.status(400).json({
        success: false,
        message: 'Listing must have brand, model, and year to generate AI report'
      });
    }

    // Prepare car data for AI analysis
    const carData = {
      brand: listing.brand,
      model: listing.model,
      year: listing.year,
      mileage: listing.mileage,
      fuelType: listing.fuelType,
      transmission: listing.transmission,
      color: listing.color,
      location: listing.location
    };

    // Generate AI report
    console.log('Generating AI report for listing:', id);
    const aiReport = await aiReportService.generateVehicleReport(carData, listing.images);

    // Increment usage counter
    await aiReportUsageService.incrementUsage(req.user._id);


    // Update listing with AI report
    const updatedListing = await Listing.findByIdAndUpdate(
      id,
      {
        aiReport: aiReport,
        lastAIAnalysis: new Date()
      },
      { new: true }
    );

    res.json({
      success: true,
      message: 'AI report generated successfully',
      data: {
        aiReport: aiReport,
        listing: {
          id: updatedListing._id,
          title: updatedListing.title,
          askingPrice: updatedListing.askingPrice
        }
      }
    });

  } catch (error) {
    console.error('Error generating AI report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI report',
      error: error.message
    });
  }
};

// @desc    Generate AI report without requiring a listing (for pre-listing analysis)
// @route   POST /api/listings/generate-ai-report
// @access  Private
const generateAIPreReport = async (req, res) => {
  try {
    const { carData, images, obdData } = req.body;

    // Check AI report usage limits
    const usageCheck = await aiReportUsageService.checkUsageLimit(req.user._id);
    
    if (!usageCheck.canGenerate) {
      return res.status(403).json({
        success: false,
        message: usageCheck.reason,
        requiresSubscription: true,
        redirectToPricing: true,
        usageInfo: {
          tier: usageCheck.tier,
          limit: usageCheck.limit,
          used: usageCheck.used,
          resetDate: usageCheck.resetDate
        }
      });
    }

    // Validate required data
    if (!carData || !carData.brand || !carData.model || !carData.year) {
      return res.status(400).json({
        success: false,
        message: 'Essential vehicle information (brand, model, year) is required for AI analysis'
      });
    }

    // Correct typos in car data
    const { correctedData, corrections } = typoCorrectionService.correctTypos(carData);
    
    console.log('Generating pre-listing AI report for:', correctedData.brand, correctedData.model, correctedData.year);
    if (corrections.length > 0) {
      console.log('Typos corrected:', corrections);
    }
    
    // Generate AI report with corrected data and OBD data
    const aiReport = await aiReportService.generateVehicleReport(correctedData, images, obdData);
    
    // Increment usage counter
    await aiReportUsageService.incrementUsage(req.user._id);
    

    res.json({
      success: true,
      message: 'AI report generated successfully',
      data: {
        aiReport: aiReport,
        corrections: corrections
      }
    });
  } catch (error) {
    console.error('Error generating pre-listing AI report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI report',
      error: error.message
    });
  }
};


// @desc    Mark listing as sold
// @route   PATCH /api/listings/:id/mark-sold
// @access  Private
const markAsSold = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // Check if user owns the listing
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark this listing as sold'
      });
    }

    const oldStatus = listing.status;
    listing.status = 'sold';
    await listing.save();

    // Update user stats
    const updateStats = {};
    
    // Decrease active listings if it was active
    if (oldStatus === 'active') {
      updateStats['stats.activeListings'] = -1;
    }
    
    // Decrease unlisted listings if it was unlisted
    if (oldStatus === 'unlisted') {
      updateStats['stats.unlistedListings'] = -1;
    }
    
    // Increase sold cars count
    updateStats['stats.soldCars'] = 1;

    await User.findByIdAndUpdate(req.user._id, {
      $inc: updateStats
    });

    res.json({
      success: true,
      message: 'Listing marked as sold successfully',
      data: { listing }
    });
  } catch (error) {
    console.error('Mark as sold error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while marking listing as sold'
    });
  }
};

// @desc    Get listing statistics
// @route   GET /api/listings/stats
// @access  Public
const getListingStats = async (req, res) => {
  try {
    // Count total listings (active and sold only, not deleted/unlisted)
    const totalListings = await Listing.countDocuments({
      status: { $in: ['active', 'sold'] }
    });

    res.json({
      success: true,
      data: {
        totalListings
      }
    });
  } catch (error) {
    console.error('Error fetching listing stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch listing statistics'
    });
  }
};

module.exports = {
  getListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  getUserListings,
  getSellerOtherListings,
  addInquiry,
  getMyListings,
  updateListingStatus,
  markAsSold,
  analyzeListing,
  generateAIReport,
  generateAIPreReport,
  getListingStats,
};


