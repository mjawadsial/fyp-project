const { AIReport, Listing } = require('../models');
const aiReportService = require('../services/aiReportService');
const aiReportUsageService = require('../services/aiReportUsageService');
const typoCorrectionService = require('../services/typoCorrectionService');

// @desc    Generate AI report for a listing
// @route   POST /api/ai-reports/generate
// @access  Private
const generateReport = async (req, res) => {
  try {
    const { carData, images, obdData, listingId, generationType = 'pre-listing' } = req.body;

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
          remaining: usageCheck.remaining,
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
    
    console.log('Generating AI report for:', correctedData.brand, correctedData.model, correctedData.year);
    if (corrections.length > 0) {
      console.log('Typos corrected:', corrections);
    }
    
    // Generate AI report with corrected data and OBD data
    const aiReportData = await aiReportService.generateVehicleReport(correctedData, images, obdData);
    
    // Increment usage counter
    await aiReportUsageService.incrementUsage(req.user._id);
    
    let aiReport = null;
    let reportId = null;

    // Only save to database if this is for an existing listing (post-listing generation)
    // Pre-listing reports should NOT be saved until user clicks "Create Listing"
    console.log('Report generation type:', generationType, 'Listing ID:', listingId);
    if (listingId && generationType === 'post-listing') {
      console.log('Saving report to database (post-listing)');
      const reportPayload = {
        listing: listingId,
        generatedBy: req.user._id,
        generationType,
        vehicleInfo: aiReportData.vehicleInfo,
        exteriorCondition: aiReportData.exteriorCondition,
        interiorCondition: aiReportData.interiorCondition,
        conditionScore: aiReportData.conditionScore,
        priceAssessment: aiReportData.priceAssessment,
        obdAnalysis: aiReportData.obdAnalysis,
        summary: aiReportData.summary,
        generatedAt: aiReportData.generatedAt,
        imageCount: aiReportData.imageCount,
        aiModel: aiReportData.aiModel,
        odometerAnalysis: aiReportData.odometerAnalysis,
        imageIntegrity: aiReportData.imageIntegrity,
        individualImageAnalysis: aiReportData.individualImageAnalysis,
        imageConsistencyCheck: aiReportData.imageConsistencyCheck,
        priceBreakdown: aiReportData.priceBreakdown
      };

      aiReport = await AIReport.findOneAndUpdate(
        { listing: listingId },
        { $set: reportPayload },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      // Update the listing with the report reference
      await Listing.findByIdAndUpdate(listingId, {
        aiReportId: aiReport._id,
        hasAIReport: true
      });

      reportId = aiReport._id;
    } else {
      console.log('NOT saving report to database (pre-listing) - will be saved when listing is created');
    }
    // For pre-listing reports, don't save to DB - just return the data
    // The report will be saved when the listing is created

    console.log('Returning report data, reportId:', reportId);
    res.json({
      success: true,
      message: 'AI report generated successfully',
      data: {
        aiReport: aiReportData,
        reportId: reportId, // null for pre-listing reports
        corrections: corrections,
        usageInfo: {
          tier: usageCheck.tier,
          limit: usageCheck.limit,
          used: usageCheck.used + 1,
          remaining: usageCheck.remaining !== 'unlimited' ? usageCheck.remaining - 1 : 'unlimited'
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

// @desc    Get AI report by ID
// @route   GET /api/ai-reports/:id
// @access  Private
const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const aiReport = await AIReport.findById(id)
      .populate('listing', 'title brand model year askingPrice')
      .populate('generatedBy', 'name email');

    if (!aiReport) {
      return res.status(404).json({
        success: false,
        message: 'AI report not found'
      });
    }

    // Allow admins to view any report, and all authenticated users to view reports
    // Only generation is restricted by subscription tier
    const isAdmin = req.user.role === 'admin';
    const isReportOwner = aiReport.generatedBy._id.toString() === req.user._id.toString();
    
    // If user is neither admin nor owner, they can still view (public reports)
    // This allows all authenticated users to view AI reports on listings
    
    res.json({
      success: true,
      data: {
        aiReport: aiReport
      }
    });
  } catch (error) {
    console.error('Error fetching AI report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch AI report',
      error: error.message
    });
  }
};

// @desc    Get AI report by listing ID
// @route   GET /api/ai-reports/listing/:listingId
// @access  Private
const getReportByListing = async (req, res) => {
  try {
    const { listingId } = req.params;

    const aiReport = await AIReport.findOne({ listing: listingId })
      .populate('listing', 'title brand model year askingPrice')
      .populate('generatedBy', 'name email');

    if (!aiReport) {
      return res.status(404).json({
        success: false,
        message: 'No AI report found for this listing'
      });
    }

    // Allow admins to view any report, and all authenticated users to view reports
    // Only generation is restricted by subscription tier
    // All authenticated users (Free, Basic, Standard, Premium, Ultimate) can view AI reports on listings
    
    res.json({
      success: true,
      data: {
        aiReport: aiReport
      }
    });
  } catch (error) {
    console.error('Error fetching AI report by listing:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch AI report',
      error: error.message
    });
  }
};

// @desc    Get user's AI report usage information
// @route   GET /api/ai-reports/usage
// @access  Private
const getUsageInfo = async (req, res) => {
  try {
    const usageInfo = await aiReportUsageService.getUsageInfo(req.user._id);

    if (!usageInfo) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        usageInfo: usageInfo
      }
    });
  } catch (error) {
    console.error('Error fetching usage info:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch usage information',
      error: error.message
    });
  }
};

module.exports = {
  generateReport,
  getReportById,
  getReportByListing,
  getUsageInfo
};
