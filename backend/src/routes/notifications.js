const express = require('express');
const router = express.Router();
const {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} = require('../controllers/notificationController');
const { auth } = require('../middleware/auth');

router.use(auth);

router.get('/', getUserNotifications);

router.put('/:notificationId/read', markAsRead);

router.put('/read-all', markAllAsRead);

router.delete('/:notificationId', deleteNotification);

module.exports = router;
