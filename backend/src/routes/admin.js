const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { auth } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminAuth');

// All admin routes require authentication and admin role
router.use(auth);
router.use(adminOnly);

// Stats
router.get('/stats', getStats);

// Review management
router.get('/reviews/pending', getPendingReviews);
router.put('/reviews/:reviewId/approve', approveReview);
router.put('/reviews/:reviewId/reject', rejectReview);

// User management
router.get('/users', getAllUsers);
router.delete('/users/:userId', deleteUser);

// Listing management
router.get('/listings', getAllListings);
router.delete('/listings/:listingId', deleteListing);

// Report management
router.get('/reports', getAllReports);
router.put('/reports/:reportId', updateReportStatus);

// User management
router.put('/users/:userId', updateUser);

// Messaging
router.post('/messages', sendMessage);
router.get('/messages/:userId', getUserMessages);

// Notifications
router.get('/notifications', getNotifications);

module.exports = router;

