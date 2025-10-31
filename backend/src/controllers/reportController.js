const { Report, User } = require('../models');

// @desc    Report a user
// @route   POST /api/reports/user/:userId
// @access  Private
const reportUser = async (req, res) => {
  try {
    const { reason, description } = req.body;
    const reportedUserId = req.params.userId;
    const reporterId = req.user._id;

    // Check if user exists
    const reportedUser = await User.findById(reportedUserId);
    if (!reportedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent self-reporting
    if (reportedUserId === reporterId.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot report yourself'
      });
    }

    // Check if already reported
    const existingReport = await Report.findOne({
      reportedUser: reportedUserId,
      reportedBy: reporterId
    });

    if (existingReport) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this user'
      });
    }

    // Create report
    const report = await Report.create({
      reportedUser: reportedUserId,
      reportedBy: reporterId,
      reason,
      description
    });

    const populatedReport = await Report.findById(report._id)
      .populate('reportedUser', 'name email')
      .populate('reportedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'User reported successfully. Our team will review this report.',
      data: { report: populatedReport }
    });
  } catch (error) {
    console.error('Report user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while reporting user'
    });
  }
};

// @desc    Get all reports (admin)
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
      .populate('reportedUser', 'name email avatar stats')
      .populate('reportedBy', 'name email')
      .populate('resolvedBy', 'name')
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
    console.error('Get reports error:', error);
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
    
    if (status === 'resolved' || status === 'dismissed') {
      report.resolvedBy = req.user._id;
      report.resolvedAt = new Date();
    }

    await report.save();

    res.json({
      success: true,
      message: 'Report updated successfully',
      data: { report }
    });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating report'
    });
  }
};

module.exports = {
  reportUser,
  getAllReports,
  updateReportStatus
};

