const express = require('express');
const router = express.Router();
const {
  getUserMessages,
  sendMessage,
  markMessageAsRead
} = require('../controllers/notificationController');
const { auth } = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Get user messages
router.get('/', getUserMessages);

// Send message to admin
router.post('/', sendMessage);

// Mark message as read
router.put('/:messageId/read', markMessageAsRead);

module.exports = router;
