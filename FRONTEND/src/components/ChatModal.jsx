import React, { useState, useEffect, useContext, useRef } from 'react';
import { X, Send, Search, MessageCircle, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'sonner';
import io from 'socket.io-client';

const ChatModal = ({ isOpen, onClose }) => {
  const { currentUser } = useContext(AuthContext);
  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  console.log('🔵 ChatModal Render:', { isOpen, hasUser: !!currentUser, conversationsCount: conversations.length });

  // Socket connection
  useEffect(() => {
    if (!isOpen || !currentUser) return;

    console.log('🔌 Initializing socket connection...');
    const socketURL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    const socket = io(socketURL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
    });

    socket.on('message:new', (data) => {
      console.log('📨 New message received:', data);
      if (selectedChat?._id === data.chatId) {
        setMessages(prev => {
          // Prevent duplicates by checking if message already exists
          const exists = prev.some(m => m._id === data.message._id);
          if (exists) {
            console.log('⚠️ Message already exists, skipping');
            return prev;
          }
          return [...prev, data.message];
        });
      }
      // Refresh conversations to update last message
      loadConversations();
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return () => {
      console.log('🔌 Cleaning up socket...');
      socket.disconnect();
    };
  }, [isOpen, currentUser, selectedChat?._id]);

  // Load conversations when modal opens
  useEffect(() => {
    if (isOpen && currentUser) {
      console.log('📂 Loading conversations...');
      loadConversations();
    }
  }, [isOpen, currentUser]);

  // Listen for refresh events
  useEffect(() => {
    const handleRefresh = () => {
      console.log('🔄 Refresh event received');
      if (isOpen) {
        loadConversations();
      }
    };

    window.addEventListener('refreshChats', handleRefresh);
    return () => window.removeEventListener('refreshChats', handleRefresh);
  }, [isOpen]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      console.log('🔄 Fetching conversations...');
      const response = await api.get('/chat/conversations');
      console.log('✅ Conversations loaded:', response.data);
      
      if (response.data.success) {
        setConversations(response.data.chats || []);
      }
    } catch (error) {
      console.error('❌ Error loading conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (chatId) => {
    try {
      console.log('📩 Loading messages for chat:', chatId);
      const response = await api.get(`/chat/${chatId}/messages?limit=50`);
      console.log('✅ Messages loaded:', response.data);
      
      if (response.data.success) {
        setMessages(response.data.messages || []);
        // Join socket room
        socketRef.current?.emit('join-chat', chatId);
      }
    } catch (error) {
      console.error('❌ Error loading messages:', error);
      toast.error('Failed to load messages');
    }
  };

  const handleSelectChat = (chat) => {
    console.log('💬 Chat selected:', chat);
    setSelectedChat(chat);
    setMessages([]); // Clear previous messages
    loadMessages(chat._id);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    const content = newMessage;
    setNewMessage('');

    try {
      console.log('📤 Sending message:', content);
      const response = await api.post(`/chat/${selectedChat._id}/messages`, { content });
      
      if (response.data.success) {
        console.log('✅ Message sent:', response.data.message);
        setMessages(prev => {
          // Prevent duplicates
          const exists = prev.some(m => m._id === response.data.message._id);
          if (exists) return prev;
          return [...prev, response.data.message];
        });
        
        // Emit via socket
        socketRef.current?.emit('message:new', {
          chatId: selectedChat._id,
          message: response.data.message
        });
      }
    } catch (error) {
      console.error('❌ Error sending message:', error);
      toast.error('Failed to send message');
      setNewMessage(content); // Restore message on error
    }
  };

  const getOtherUser = (chat) => {
    if (!currentUser || !chat?.participants) return null;
    return chat.participants.find(p => p && p._id !== currentUser._id);
  };

  const filteredConversations = conversations.filter(conv => {
    const other = getOtherUser(conv);
    return other?.name?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Don't render if not open or no user
  if (!isOpen || !currentUser) {
    console.log('⏸️ ChatModal not rendering - isOpen:', isOpen, 'user:', !!currentUser);
    return null;
  }

  console.log('✅ ChatModal rendering modal content...');

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[99999]"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-5xl h-[600px] flex shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sidebar - Conversations List */}
        <div className="w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-900">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Messages</h2>
              <div className="flex gap-2">
                <button
                  onClick={loadConversations}
                  disabled={isLoading}
                  className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition disabled:opacity-50"
                  title="Refresh"
                >
                  <Loader2 size={18} className={`text-gray-600 dark:text-gray-400 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
                  title="Close"
                >
                  <X size={18} className="text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="animate-spin text-gray-400" size={24} />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-gray-500 dark:text-gray-400 px-4">
                <MessageCircle size={32} className="mb-2 opacity-50" />
                <p className="text-sm text-center">No conversations yet</p>
                <p className="text-xs text-center mt-1">Start chatting from blog posts</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const other = getOtherUser(conv);
                if (!other) return null;

                return (
                  <button
                    key={conv._id}
                    onClick={() => handleSelectChat(conv)}
                    className={`w-full p-4 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition border-b border-gray-200 dark:border-gray-700 ${
                      selectedChat?._id === conv._id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    {/* Avatar */}
                    {other.avatar ? (
                      <img
                        src={other.avatar}
                        alt={other.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                        {other.name?.charAt(0).toUpperCase()}
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1 text-left">
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {other.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {other.email}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-gray-800">
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-blue-600">
                <div className="flex items-center gap-3">
                  {(() => {
                    const other = getOtherUser(selectedChat);
                    return (
                      <>
                        {other?.avatar ? (
                          <img
                            src={other.avatar}
                            alt={other.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-300 flex items-center justify-center text-white font-bold">
                            {other?.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-white">{other?.name || 'User'}</h3>
                          <p className="text-xs text-blue-100">{other?.email || ''}</p>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                    <div className="text-center">
                      <MessageCircle size={48} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No messages yet</p>
                      <p className="text-xs mt-1">Start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  messages.map((msg, index) => {
                    const isOwn = msg.sender?._id === currentUser._id;
                    // Use combination of _id and index as fallback for unique keys
                    const uniqueKey = msg._id ? `${msg._id}-${index}` : `msg-${index}-${msg.createdAt}`;
                    
                    // Parse and format the timestamp
                    let timeStr = '00:00';
                    try {
                      const date = new Date(msg.createdAt);
                      if (!isNaN(date.getTime())) {
                        timeStr = date.toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: false
                        });
                      }
                    } catch (e) {
                      console.error('Error parsing date:', e);
                    }
                    
                    return (
                      <div
                        key={uniqueKey}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs px-4 py-2 rounded-2xl ${
                            isOwn
                              ? 'bg-blue-600 text-white rounded-br-none'
                              : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
                          }`}
                        >
                          <p className="text-sm break-words">{msg.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              isOwn ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                            }`}
                          >
                            {timeStr}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-gray-400">
              <div className="text-center">
                <MessageCircle size={64} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">Select a conversation</p>
                <p className="text-sm mt-1">Choose a chat to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatModal;
