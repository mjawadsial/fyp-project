const express = require('express');
const router = express.Router();
const {
  getUserMessages,
  sendMessage,
  markMessageAsRead
} = require('../controllers/notificationController');
const { auth } = require('../middleware/auth');

router.use(auth);

router.get('/', getUserMessages);

router.post('/', sendMessage);

router.put('/:messageId/read', markMessageAsRead);

module.exports = router;
