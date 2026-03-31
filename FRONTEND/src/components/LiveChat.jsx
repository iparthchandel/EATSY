import React, { useState, useContext, useEffect, useRef } from 'react';
import { Send, X, Phone, MoreVertical } from 'lucide-react';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import io from 'socket.io-client';

const LiveChat = ({ chat, onClose }) => {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Safety check: if chat or user are undefined, don't render
  if (!chat || !user) {
    console.log('LiveChat safety check failed:', { 
      hasChat: !!chat, 
      hasUser: !!user,
      chat: chat
    });
    return null;
  }

  // Ensure participants is an array and find other user
  const participants = Array.isArray(chat.participants) ? chat.participants : [];
  const otherUser = participants.find(p => p && p._id && p._id !== user._id);
  
  // If we can't find another user, log but still show the chat interface
  if (!otherUser) {
    console.log('No other user found in participants:', participants);
  }

  // Initialize socket connection
  useEffect(() => {
    if (!chat?._id || chat._id.startsWith('temp-')) return;

    const socketURL = process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:5000';
    socketRef.current = io(socketURL);

    socketRef.current.emit('join-chat', chat._id);

    socketRef.current.on('message:new', (data) => {
      setMessages(prev => [...prev, data.message]);
    });

    socketRef.current.on('user-typing', () => {
      setIsTyping(true);
    });

    socketRef.current.on('user-stopped-typing', () => {
      setIsTyping(false);
    });

    return () => {
      socketRef.current?.emit('leave-chat', chat._id);
      socketRef.current?.disconnect();
    };
  }, [chat?._id]);

  // Fetch messages on load (only for saved conversations)
  useEffect(() => {
    if (!chat?._id || chat._id.startsWith('temp-')) return;
    
    fetchMessages();
  }, [chat?._id]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchMessages = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(`/chat/${chat._id}/messages?limit=30`);
      if (response.data.success) {
        setMessages(response.data.messages);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageContent = newMessage;
    setNewMessage('');

    try {
      const response = await api.post(`/chat/${chat._id}/messages`, {
        content: messageContent
      });

      if (response.data.success) {
        setMessages(prev => [...prev, response.data.message]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setNewMessage(messageContent);
    }
  };

  const handleTyping = () => {
    socketRef.current?.emit('typing', chat._id, {
      userId: user._id,
      name: user.name
    });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('stop-typing', chat._id);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-20 right-6 w-96 h-96 bg-white dark:bg-gray-800 rounded-lg shadow-2xl flex flex-col z-40 border border-gray-200 dark:border-gray-700"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-blue-600">
        <div className="flex items-center gap-3">
          {otherUser?.avatar ? (
            <img
              src={otherUser.avatar}
              alt={otherUser.name}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-300 flex items-center justify-center text-white text-sm font-bold">
              {otherUser?.name?.charAt(0) || 'U'}
            </div>
          )}
          <div>
            <h3 className="text-sm font-semibold text-white">{otherUser?.name || 'User'}</h3>
            <p className="text-xs text-blue-100">
              {isTyping ? 'typing...' : 'online'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1 hover:bg-blue-400 rounded transition text-white">
            <Phone size={16} />
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-blue-400 rounded transition text-white"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500 dark:text-gray-400">Loading messages...</div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <p className="text-sm">Start a conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg._id}
              className={`flex ${msg.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.sender._id === user._id
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
                }`}
              >
                <p className="text-sm break-words">{msg.content}</p>
                <p className={`text-xs mt-1 ${
                  msg.sender._id === user._id ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="border-t border-gray-200 dark:border-gray-700 p-4 flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            handleTyping();
          }}
          placeholder="Type a message..."
          className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm dark:text-white"
        />
        <button
          type="submit"
          disabled={!newMessage.trim()}
          className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          <Send size={18} />
        </button>
      </form>
    </motion.div>
  );
};

export default LiveChat;
