import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Phone, Mail, Clock, MapPin, User, ShoppingBag, Headphones, Bot, Sparkles, ChevronDown, Search, ExternalLink, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { generateAIResponse, getGeminiReady } from '../lib/gemini';
import { toast } from 'sonner';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [currentFlow, setCurrentFlow] = useState('main');
  const [userOrders, setUserOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const { currentUser } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      try {
        setTimeout(() => {
          setIsTyping(true);
        }, 500);
        
        setTimeout(() => {
          setIsTyping(false);
          const userName = currentUser?.name ? currentUser.name.split(' ')[0] : 'there';
          addBotMessage(`Hello ${userName}! 👋`, false);
        }, 1500);
        
        setTimeout(() => {
          setIsTyping(true);
        }, 2000);
        
        setTimeout(() => {
          setIsTyping(false);
          try {
            const aiStatus = getGeminiReady() ? ' Powered by AI 🤖' : '';
            addBotMessage(`I'm your EATSY Assistant. I can help you with order tracking, restaurant info, and food recommendations.${aiStatus} What can I help you with today? 🍽️`, true);
          } catch (err) {
            console.error('Error checking Gemini status:', err);
            addBotMessage(`I'm your EATSY Assistant. I can help you with order tracking, restaurant info, and food recommendations. What can I help you with today? 🍽️`, true);
          }
        }, 3500);
      } catch (error) {
        console.error('Error initializing chatbot:', error);
        addBotMessage("Welcome to EATSY! How can I help you today? 🍽️", true);
      }
    }
  }, [isOpen, currentUser]);

  const addBotMessage = (text, showOptions = false) => {
    const message = {
      id: Date.now() + Math.random(),
      text,
      sender: 'bot',
      timestamp: new Date(),
      showOptions
    };
    setMessages(prev => [...prev, message]);
  };

  const addUserMessage = (text) => {
    const message = {
      id: Date.now() + Math.random(),
      text,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, message]);
  };

  const fetchUserOrders = async () => {
    if (!currentUser) {
      addBotMessage("🔐 Please log in to view your orders. You can sign in from the navigation menu above.", false);
      setTimeout(() => {
        addBotMessage("Is there anything else I can help you with? 😊", true);
      }, 1500);
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.get('/orders/myorders');
      setUserOrders(response.data);
      
      if (response.data.length === 0) {
        addBotMessage("📦 You haven't placed any orders yet! Ready to explore our delicious restaurants? I can help you find something amazing!", false);
        setTimeout(() => {
          addBotMessage("What would you like to do next? 🤔", true);
        }, 1500);
      } else {
        addBotMessage(`🎉 I found ${response.data.length} order${response.data.length > 1 ? 's' : ''} for you! Click on any order below to check its status:`);
        setCurrentFlow('ordersList');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      addBotMessage("⚠️ I'm having trouble accessing your orders right now. Please try again in a moment, or contact our support team if the issue persists.", false);
      setTimeout(() => {
        addBotMessage("What else can I help you with? 🤗", true);
      }, 1500);
    } finally {
      setIsLoading(false);
    }
  };

  const getOrderStatus = async (orderId) => {
    setIsLoading(true);
    try {
      const response = await api.get(`/orders/${orderId}`);
      const order = response.data;
      
      const statusMessages = {
        'pending': '⏳ Your order is being processed by the restaurant',
        'confirmed': '✅ Order confirmed! The kitchen is preparing your food',
        'preparing': '👨‍🍳 Chef is working their magic on your order',
        'out_for_delivery': '🚚 Your food is on its way! Delivery partner is en route',
        'delivered': '🎉 Order delivered successfully! Hope you enjoyed your meal',
        'cancelled': '❌ This order was cancelled'
      };

      const statusMessage = statusMessages[order.orderStatus] || 'Order status unknown';
      const orderTotal = order.totalPrice || 0;
      const orderDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }) : 'Unknown date';
      
      addBotMessage(
        `📋 **Order Details**\n\n` +
        `🆔 Order ID: #${order._id ? order._id.slice(-6) : 'Unknown'}\n` +
        `📊 Status: ${statusMessage}\n` +
        `💰 Total Amount: ₹${orderTotal}\n` +
        `📅 Order Date: ${orderDate}\n\n` +
        `Need help with anything else? I'm here for you! 😊`, 
        true
      );
      
      setCurrentFlow('main');
    } catch (error) {
      console.error('Error fetching order status:', error);
      addBotMessage("🔍 I'm having trouble getting that order status right now. Please try again shortly or contact our support team for immediate assistance! 📞", false);
      setTimeout(() => {
        addBotMessage("What else can I help you with? 🤗", true);
      }, 1500);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAIResponse = async (userMessage) => {
    try {
      setIsTyping(true);
      console.log('📤 Sending to AI:', userMessage);
      
      const aiResponse = await generateAIResponse(userMessage, {
        userName: currentUser?.name || 'Customer',
        isLoggedIn: !!currentUser,
        orderCount: userOrders.length
      });

      console.log('📥 AI Response:', aiResponse);
      setIsTyping(false);

      if (aiResponse?.success && aiResponse?.text) {
        addBotMessage(aiResponse.text, false);
      } else if (aiResponse?.text) {
        addBotMessage(aiResponse.text, false);
      } else {
        // Fallback to menu if AI fails
        console.warn('⚠️ AI response failed, showing menu');
        addBotMessage("I understand you're looking for assistance! Let me show you all the ways I can help you:", true);
      }
    } catch (error) {
      console.error('❌ Error getting AI response:', error);
      setIsTyping(false);
      addBotMessage("I'm having trouble processing that right now. Let me show you how I can help:", true);
    }
  };

  const handleOptionClick = (option) => {
    addUserMessage(option);
    setCurrentFlow('main');
    setIsTyping(true);
    
    setTimeout(() => {
      setIsTyping(false);
      
      switch (option) {
        case '🔍 Track My Orders':
          fetchUserOrders();
          break;

        case '📋 Order History':
          if (!currentUser) {
            addBotMessage("🔐 Please log in to view your order history. Once you're signed in, I'll show you all your delicious past orders!", false);
            setTimeout(() => addBotMessage("What else can I help you with? 😊", true), 1500);
          } else {
            addBotMessage("📊 Let me fetch your complete order history...", false);
            fetchUserOrders();
          }
          break;

        case '🏪 Restaurant Info':
          addBotMessage(
            "🏪 **EATSY Information**\n\n" +
            "🕐 **Operating Hours:** 9:00 AM - 11:00 PM (Daily)\n" +
            "📍 **Delivery Coverage:** We deliver across the entire city\n" +
            "⚡ **Average Delivery Time:** 30-45 minutes\n" +
            "💳 **Payment Methods:** Cash on Delivery, UPI, Credit/Debit Cards, Digital Wallets\n" +
            "🚚 **Delivery Fee:** ₹29 (FREE on orders above ₹199)\n" +
            "📱 **Customer Support:** 24/7 assistance available\n" +
            "🍽️ **Multiple Cuisines:** Indian, Chinese, Italian, and more!\n\n" +
            "Anything specific you'd like to know? 🤔", 
            true
          );
          break;

        case '❓ Need Help':
          setCurrentFlow('customerCare');
          addBotMessage(
            "🛠️ **Customer Support Options**\n\n" +
            "I'm here to help! You can reach our support team through:\n\n" +
            "📞 **Phone:** +91-9876543210\n" +
            "📧 **Email:** support@eatsy.com\n" +
            "💬 **WhatsApp:** +91-9876543210\n" +
            "🌐 **Live Chat:** Available 24/7 on our website\n\n" +
            "🕐 **Support Hours:** 24/7 (We're always here for you!)\n\n" +
            "Or feel free to describe your issue here, and I'll do my best to help immediately! 💪"
          );
          break;

        case '👨‍💼 Talk to Human':
          addBotMessage(
            "🤝 **Connect with Our Support Team**\n\n" +
            "I'll connect you with our amazing human support agents:\n\n" +
            "📞 **Immediate Support:** +91-9876543210\n" +
            "📧 **Email Support:** support@eatsy.com\n" +
            "💬 **WhatsApp Support:** +91-9876543210\n" +
            "🌐 **Live Website Chat:** Available on eatsy.com\n\n" +
            "🌟 Our friendly support team is available 24/7 and would love to assist you personally!"
          );
          setTimeout(() => addBotMessage("Is there anything else I can help you with while you're here? 😊", true), 2500);
          break;

        case '↩️ Back to Menu':
          setCurrentFlow('main');
          addBotMessage("🏠 Back to the main menu! How can I assist you today?", true);
          break;

        case '🍕 Food Recommendations':
          addBotMessage("🍕 **Let me find the perfect meal for you!**\n\nWhat type of food are you in the mood for?\n• Spicy & Flavorful\n• Light & Healthy\n• Sweet & Desserts\n• Comfort Food\n• Quick Bites", true);
          break;

        case '🔍 Search Restaurants':
          addBotMessage(
            "🔍 **Find Your Perfect Restaurant!**\n\n" +
            "You can search for restaurants by:\n" +
            "• Cuisine type (Italian, Chinese, Indian, etc.)\n" +
            "• Restaurant name\n" +
            "• Food category\n" +
            "• Location\n\n" +
            "Just tell me what you're craving! 🍕🍜🍔"
          );
          break;

        default:
          break;
      }
    }, 800);
  };

  const handleOrderSelect = (order) => {
    setSelectedOrderId(order._id);
    addUserMessage(`📦 Order #${order._id ? order._id.slice(-6) : 'Unknown'} - ₹${order.totalPrice || 0}`);
    
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      getOrderStatus(order._id);
    }, 1000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading || isTyping) return;

    const userInput = input.trim();
    addUserMessage(userInput);
    setInput('');

    if (currentFlow === 'customerCare') {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        addBotMessage(
          "📝 **Issue Recorded Successfully**\n\n" +
          `Your concern: "${userInput}"\n\n` +
          "✅ I've forwarded this to our customer care team. They'll contact you within 24 hours.\n\n" +
          "📞 For immediate assistance: +91-9876543210\n\n" +
          "What else can I help you with? 😊", 
          true
        );
        setCurrentFlow('main');
      }, 1200);
    } else if (getGeminiReady()) {
      // Use AI for natural language processing
      handleAIResponse(userInput);
    } else {
      // Fallback to keyword-based routing
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        
        const lowerInput = userInput.toLowerCase();
        
        if (lowerInput.includes('order') && (lowerInput.includes('status') || lowerInput.includes('track'))) {
          handleOptionClick('🔍 Track My Orders');
        } else if (lowerInput.includes('contact') || lowerInput.includes('phone') || lowerInput.includes('customer care') || lowerInput.includes('support')) {
          handleOptionClick('👨‍💼 Talk to Human');
        } else if (lowerInput.includes('hours') || lowerInput.includes('time') || lowerInput.includes('open') || lowerInput.includes('delivery') || lowerInput.includes('fee')) {
          handleOptionClick('🏪 Restaurant Info');
        } else if (lowerInput.includes('restaurant') || lowerInput.includes('food') || lowerInput.includes('search') || lowerInput.includes('cuisine')) {
          handleOptionClick('🔍 Search Restaurants');
        } else if (lowerInput.includes('recommend') || lowerInput.includes('suggest') || lowerInput.includes('craving')) {
          handleOptionClick('🍕 Food Recommendations');
        } else if (lowerInput.includes('help') || lowerInput.includes('problem') || lowerInput.includes('issue')) {
          handleOptionClick('❓ Need Help');
        } else {
          addBotMessage(
            "🤖 I understand you're looking for assistance! Let me show you all the ways I can help you:",
            true
          );
        }
      }, 1200);
    }
  };

  const mainOptions = [
    '🔍 Track My Orders',
    '📋 Order History', 
    '🏪 Restaurant Info',
    '🍕 Food Recommendations',
    '🔍 Search Restaurants',
    '❓ Need Help'
  ];

  const customerCareOptions = [
    '👨‍💼 Talk to Human',
    '↩️ Back to Menu'
  ];

  const renderOptions = () => {
    const options = currentFlow === 'customerCare' ? customerCareOptions : mainOptions;
    
    return (
      <div className="flex flex-wrap gap-2 mt-4">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(option)}
            className="px-4 py-2.5 bg-gradient-to-r from-eatsy-primary to-red-500 hover:from-red-500 hover:to-eatsy-primary text-white rounded-xl transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 border border-eatsy-primary/20"
          >
            {option}
          </button>
        ))}
      </div>
    );
  };

  const renderOrdersList = () => {
    if (userOrders.length === 0) return null;

    return (
      <div className="mt-4 space-y-3 max-h-60 overflow-y-auto">
        {userOrders.slice(0, 5).map((order) => (
          <div
            key={order._id}
            onClick={() => handleOrderSelect(order)}
            className="p-4 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-700/50 transition-all duration-300 border border-gray-600/30 hover:border-blue-500/50 transform hover:scale-102 shadow-lg backdrop-blur-sm"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-eatsy-primary to-red-500 rounded-full flex items-center justify-center">
                  <ShoppingBag size={18} className="text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white text-sm">
                    Order #{order._id ? order._id.slice(-6) : 'Unknown'}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    📅 {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Unknown date'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-eatsy-primary text-sm">₹{order.totalPrice}</div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  order.orderStatus === 'delivered' ? 'bg-green-600/20 text-green-400 border border-green-500/30' :
                  order.orderStatus === 'out_for_delivery' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                  order.orderStatus === 'preparing' ? 'bg-yellow-600/20 text-yellow-400 border border-yellow-500/30' :
                  order.orderStatus === 'confirmed' ? 'bg-teal-600/20 text-teal-400 border border-teal-500/30' :
                  order.orderStatus === 'cancelled' ? 'bg-red-600/20 text-red-400 border border-red-500/30' :
                  'bg-gray-600/20 text-gray-400 border border-gray-500/30'
                }`}>
                  {order.orderStatus ? order.orderStatus.replace('_', ' ').toUpperCase() : 'UNKNOWN'}
                </span>
              </div>
            </div>
          </div>
        ))}
        {userOrders.length > 5 && (
          <div className="text-xs text-gray-500 text-center bg-gray-800/30 p-2 rounded-lg">
            ✨ Showing latest 5 orders
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="group relative bg-gradient-to-r from-eatsy-primary to-red-500 hover:from-red-500 hover:to-eatsy-primary text-white p-4 rounded-2xl shadow-2xl transition-all duration-300 hover:scale-110 transform border border-eatsy-primary/20 backdrop-blur-sm"
        >
          {isOpen ? (
            <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
          ) : (
            <div className="relative">
              <MessageCircle size={24} className="group-hover:scale-110 transition-transform duration-300" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-eatsy-accent rounded-full animate-pulse border-2 border-eatsy-primary"></div>
            </div>
          )}
        </button>
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[600px] bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700/50 z-50 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-gray-800/90 to-gray-900/90 backdrop-blur-sm text-white p-5 border-b border-gray-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-11 h-11 bg-gradient-to-r from-eatsy-primary to-red-500 rounded-full flex items-center justify-center shadow-lg">
                    <Bot size={22} className="text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-eatsy-accent rounded-full border-2 border-gray-800 animate-pulse"></div>
                </div>
                <div>
                  <h3 className="font-bold flex items-center text-lg">
                    ASK EATSY
                    {getGeminiReady() && <Zap size={16} className="ml-2 text-eatsy-accent" />}
                    <Sparkles size={16} className="ml-1 text-eatsy-accent" />
                  </h3>
                  <div className="text-sm text-gray-300 flex items-center">
                    <div className="w-2 h-2 bg-eatsy-accent rounded-full mr-2 animate-pulse"></div>
                    Online • Ready to help
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-gray-700/50 p-2 rounded-xl transition-all duration-300 group"
              >
                <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-gray-900/90 to-gray-900/95 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className="flex items-start space-x-3 max-w-[85%]">
                  {message.sender === 'bot' && (
                    <div className="w-8 h-8 bg-gradient-to-r from-eatsy-primary to-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                      <Bot size={16} className="text-white" />
                    </div>
                  )}
                  <div
                    className={`p-4 rounded-2xl shadow-lg ${
                      message.sender === 'user'
                        ? 'bg-gradient-to-r from-eatsy-primary to-red-500 text-white rounded-br-md border border-eatsy-primary/20'
                        : 'bg-gray-800/70 backdrop-blur-sm text-gray-100 border border-gray-700/50 rounded-bl-md'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-line leading-relaxed">{message.text}</div>
                    {message.sender === 'bot' && message.showOptions && renderOptions()}
                    {message.sender === 'bot' && currentFlow === 'ordersList' && renderOrdersList()}
                  </div>
                  {message.sender === 'user' && (
                    <div className="w-8 h-8 bg-gradient-to-r from-gray-600 to-gray-700 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-eatsy-primary to-red-500 rounded-full flex items-center justify-center shadow-lg">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-gray-800/70 backdrop-blur-sm text-gray-100 p-4 rounded-2xl rounded-bl-md border border-gray-700/50 shadow-lg">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-eatsy-primary rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-eatsy-primary rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                        <div className="w-2 h-2 bg-eatsy-primary rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      </div>
                      <div className="text-sm text-gray-300">AI is thinking...</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full flex items-center justify-center shadow-lg">
                    <Bot size={16} className="text-white" />
                  </div>
                  <div className="bg-gray-800/70 backdrop-blur-sm text-gray-100 p-4 rounded-2xl rounded-bl-md border border-gray-700/50 shadow-lg">
                    <div className="flex items-center space-x-3">
                      <div className="animate-spin h-4 w-4 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                      <div className="text-sm text-gray-300">Fetching data...</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Section */}
          <div className="p-5 border-t border-gray-700/50 bg-gray-800/90 backdrop-blur-sm">
            <form onSubmit={handleSubmit} className="flex space-x-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={getGeminiReady() ? "Ask me anything..." : "Type a question..."}
                  className="w-full p-3 bg-gray-700/50 border border-gray-600/50 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-white placeholder-gray-400 transition-all duration-300 pr-10"
                />
                <Search size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
              <button
                type="submit"
                disabled={!input.trim() || isLoading || isTyping}
                className="bg-gradient-to-r from-eatsy-primary to-red-500 hover:from-red-500 hover:to-eatsy-primary disabled:from-gray-600 disabled:to-gray-700 text-white p-3 rounded-xl transition-all duration-300 hover:scale-105 disabled:scale-100 shadow-lg disabled:opacity-50"
              >
                <Send size={20} />
              </button>
            </form>
            <div className="flex items-center justify-center mt-3 space-x-2">
              <div className="w-2 h-2 bg-eatsy-primary rounded-full animate-pulse"></div>
              <div className="text-xs text-gray-400 text-center">
                {getGeminiReady() ? '• AI-Powered • Secure & Private' : '• Always Available • Secure & Private'}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
