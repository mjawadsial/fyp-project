const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth');
const listingRoutes = require('./listings');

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

module.exports = router;

