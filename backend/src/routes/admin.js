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
  getUserMessages,
  syncStats
} = require('../controllers/adminController');
const { auth } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminAuth');

router.use(auth);
router.use(adminOnly);

router.get('/stats', getStats);

router.post('/sync-stats', syncStats);

router.get('/reviews/pending', getPendingReviews);
router.put('/reviews/:reviewId/approve', approveReview);
router.put('/reviews/:reviewId/reject', rejectReview);

router.get('/users', getAllUsers);
router.delete('/users/:userId', deleteUser);

router.get('/listings', getAllListings);
router.delete('/listings/:listingId', deleteListing);

router.get('/reports', getAllReports);
router.put('/reports/:reportId', updateReportStatus);

router.put('/users/:userId', updateUser);

router.post('/messages', sendMessage);
router.get('/messages/:userId', getUserMessages);

router.get('/notifications', getNotifications);

module.exports = router;
