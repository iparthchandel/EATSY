const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');

// Get or create conversation
exports.getOrCreateConversation = async (req, res) => {
  try {
    const { userId: targetUserId } = req.params;
    const currentUserId = req.user._id;

    if (currentUserId === targetUserId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create conversation with yourself'
      });
    }

    // Find existing conversation
    let chat = await Chat.findOne({
      participants: { $all: [currentUserId, targetUserId] }
    }).populate('participants', 'name avatar email');

    // Create new if doesn't exist
    if (!chat) {
      chat = new Chat({
        participants: [currentUserId, targetUserId]
      });
      await chat.save();
      await chat.populate('participants', 'name avatar email');
    }

    res.json({
      success: true,
      chat
    });
  } catch (error) {
    console.error('Error in getOrCreateConversation:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating/fetching conversation'
    });
  }
};

// Get user conversations
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 20 } = req.query;

    console.log('Fetching conversations for user:', userId);
    const skip = (page - 1) * limit;

    // Use lean() for better performance, then manually get other user
    const chats = await Chat.find({ participants: userId })
      .populate('participants', 'name avatar email _id')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    console.log('Found chats:', chats.length);

    const total = await Chat.countDocuments({ participants: userId });

    res.json({
      success: true,
      chats: chats || [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error in getConversations:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching conversations'
    });
  }
};

// Get messages in a conversation
exports.getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 30 } = req.query;
    const userId = req.user._id;

    const skip = (page - 1) * limit;

    // Verify user is in conversation
    const chat = await Chat.findById(chatId);
    if (!chat.participants.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this chat'
      });
    }

    const messages = await Message.find({ chat: chatId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Message.countDocuments({ chat: chatId });

    res.json({
      success: true,
      messages: messages.reverse(),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error in getMessages:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching messages'
    });
  }
};

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message content is required'
      });
    }

    // Verify user is in conversation
    const chat = await Chat.findById(chatId);
    if (!chat.participants.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this chat'
      });
    }

    // Create message
    const message = new Message({
      chat: chatId,
      sender: userId,
      content
    });
    await message.save();
    await message.populate('sender', 'name avatar');

    // Update chat
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: message._id,
      lastMessageAt: new Date()
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(chatId).emit('message:new', {
        chatId,
        message: message
      });
    }

    res.status(201).json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Error in sendMessage:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending message'
    });
  }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findByIdAndUpdate(
      messageId,
      {
        isRead: true,
        $push: {
          readBy: {
            user: userId,
            readAt: new Date()
          }
        }
      },
      { new: true }
    );

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('message:read', {
        messageId,
        readBy: userId
      });
    }

    res.json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Error in markAsRead:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking message as read'
    });
  }
};

// Get user online status (placeholder - in production use Redis)
exports.getUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // In production, store online status in Redis
    // For now, return dummy status
    res.json({
      success: true,
      status: 'online' // Would be fetched from cache in production
    });
  } catch (error) {
    console.error('Error in getUserStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting user status'
    });
  }
};

// Get single chat by ID
exports.getChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    const chat = await Chat.findById(chatId)
      .populate('participants', 'name avatar email _id');

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: 'Chat not found'
      });
    }

    // Verify user is in conversation
    if (!chat.participants.some(p => p._id.toString() === userId.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this chat'
      });
    }

    res.json({
      success: true,
      chat
    });
  } catch (error) {
    console.error('Error in getChat:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching chat'
    });
  }
};
