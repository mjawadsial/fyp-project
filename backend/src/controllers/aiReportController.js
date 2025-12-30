const { AIReport, Listing } = require('../models');
const aiReportService = require('../services/aiReportService');
const aiReportUsageService = require('../services/aiReportUsageService');
const typoCorrectionService = require('../services/typoCorrectionService');

const generateReport = async (req, res) => {
  try {
    const { carData, images, obdData, listingId, generationType = 'pre-listing' } = req.body;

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

    if (!carData || !carData.brand || !carData.model || !carData.year) {
      return res.status(400).json({
        success: false,
        message: 'Essential vehicle information (brand, model, year) is required for AI analysis'
      });
    }

    const { correctedData, corrections } = typoCorrectionService.correctTypos(carData);
    
    console.log('Generating AI report for:', correctedData.brand, correctedData.model, correctedData.year);
    if (corrections.length > 0) {
      console.log('Typos corrected:', corrections);
    }
    
    const aiReportData = await aiReportService.generateVehicleReport(correctedData, images, obdData);
    
    await aiReportUsageService.incrementUsage(req.user._id);
    
    let aiReport = null;
    let reportId = null;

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

      await Listing.findByIdAndUpdate(listingId, {
        aiReportId: aiReport._id,
        hasAIReport: true
      });

      reportId = aiReport._id;
    } else {
      console.log('NOT saving report to database (pre-listing) - will be saved when listing is created');
    }

    console.log('Returning report data, reportId:', reportId);
    res.json({
      success: true,
      message: 'AI report generated successfully',
      data: {
        aiReport: aiReportData,
        reportId: reportId,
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

    const isAdmin = req.user.role === 'admin';
    const isReportOwner = aiReport.generatedBy._id.toString() === req.user._id.toString();
    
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
