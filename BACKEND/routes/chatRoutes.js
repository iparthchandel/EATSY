const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
  markAsRead,
  getUserStatus,
  getChat
} = require('../controllers/chatController');

// Conversation routes
router.post('/conversation/:userId', protect, getOrCreateConversation);
router.get('/conversations', protect, getConversations);
router.get('/:chatId', protect, getChat);

// Message routes
router.get('/:chatId/messages', protect, getMessages);
router.post('/:chatId/messages', protect, sendMessage);
router.patch('/message/:messageId/read', protect, markAsRead);

// Status routes
router.get('/status/:userId', getUserStatus);

module.exports = router;
