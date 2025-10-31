const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth');
const listingRoutes = require('./listings');
const reviewRoutes = require('./reviews');
const inquiryRoutes = require('./inquiries');
const adminRoutes = require('./admin');
const reportRoutes = require('./reports');
const aiReportRoutes = require('./aiReports');
const userRoutes = require('./users');
const notificationRoutes = require('./notifications');
const messageRoutes = require('./messages');
const pricingRoutes = require('./pricing');

// Health check route
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Car Purchase System API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/listings', listingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/admin', adminRoutes);
router.use('/reports', reportRoutes);
router.use('/ai-reports', aiReportRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/messages', messageRoutes);
router.use('/pricing', pricingRoutes);

module.exports = router;


