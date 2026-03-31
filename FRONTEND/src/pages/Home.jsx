import React, { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
// Import the correct function from our fixed gemini.js file
import { generateFoodResponse } from '../utils/gemini';
import { AuthContext } from '../context/AuthContext';
import RestaurantCard from '../components/restaurant/RestaurantCard';
import DishCard from '../components/dish/DishCard';
import { Search, ChevronRight, Utensils, Clock, Award, TrendingUp, X, MessageCircle, Send, Info, ExternalLink } from 'lucide-react';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isSearching, setIsSearching] = useState(false);
  
  // Chat Craving states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { 
      id: 1, 
      type: 'bot', 
      text: 'Hi! Welcome to BotPenguin. I\'ll be assisting you here today.'
    },
    { 
      id: 2, 
      type: 'bot', 
      text: 'How can I help you today?',
      options: [
        { id: 'demo', text: 'Book a Demo' },
        { id: 'about', text: 'Know about me' },
        { id: 'usecases', text: 'Chatbot use cases' }
      ]
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const chatEndRef = useRef(null);
  
  // Removed parallax effect for better performance
  
  
  // Fetch featured restaurants from MongoDB
  const { data: featuredRestaurants, isLoading: restaurantsLoading } = useQuery({
    queryKey: ['featuredRestaurants'],
    queryFn: async () => {
      try {
        const response = await api.get('/restaurants/featured');
        return response.data;
      } catch (error) {
        console.error('Error fetching featured restaurants:', error);
        throw error;
      }
    },
    retry: 1
  });
  
  // Fetch all restaurants for broader filtering and search
  const { data: allRestaurants } = useQuery({
    queryKey: ['allRestaurants'],
    queryFn: async () => {
      try {
        const response = await api.get('/restaurants');
        return response.data;
      } catch (error) {
        console.error('Error fetching all restaurants:', error);
        throw error;
      }
    },
    retry: 1
  });
  
  // Fetch all dishes for category filtering
  const { data: allDishes, isLoading: allDishesLoading } = useQuery({
    queryKey: ['allDishes'],
    queryFn: async () => {
      try {
        const response = await api.get('/dishes');
        return response.data;
      } catch (error) {
        console.error('Error fetching all dishes:', error);
        throw error;
      }
    },
    retry: 1
  });
  
  // Fetch featured dishes from MongoDB
  const { data: featuredDishes, isLoading: dishesLoading } = useQuery({
    queryKey: ['featuredDishes'],
    queryFn: async () => {
      try {
        const response = await api.get('/dishes/featured');
        return response.data;
      } catch (error) {
        console.error('Error fetching featured dishes:', error);
        throw error;
      }
    },
    retry: 1
  });
  
  // Filter restaurants based on search query only (not by dish categories)
  const filteredRestaurants = allRestaurants?.filter(restaurant => 
    searchQuery === '' || 
    restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    restaurant.cuisine?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    restaurant.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Featured restaurants should always show (not filtered by dish categories)
  const filteredFeaturedRestaurants = featuredRestaurants;
  
  // Filter featured dishes based on active category
  const filteredFeaturedDishes = featuredDishes?.filter(dish =>
    activeCategory === 'All' || 
    dish.category?.toLowerCase() === activeCategory.toLowerCase() ||
    dish.cuisine?.toLowerCase() === activeCategory.toLowerCase()
  );

  // Filter all dishes based on active category (fallback when no featured dishes)
  const filteredAllDishes = allDishes?.filter(dish =>
    activeCategory === 'All' || 
    dish.category?.toLowerCase() === activeCategory.toLowerCase() ||
    dish.cuisine?.toLowerCase() === activeCategory.toLowerCase()
  );

  // Use featured dishes if available, otherwise fall back to all dishes for the category
  const displayDishes = filteredFeaturedDishes?.length > 0 ? filteredFeaturedDishes : filteredAllDishes?.slice(0, 10);

  // Get unique categories from all dishes dynamically
  const getDynamicCategories = () => {
    if (!allDishes || allDishes.length === 0) return [{ id: 'all', name: 'All', icon: <Utensils size={18} /> }];
    
    const uniqueCategories = new Set();
    allDishes.forEach(dish => {
      if (dish.category) {
        uniqueCategories.add(dish.category);
      }
    });
    
    const categoryIcons = {
      'appetizer': '🥗',
      'main course': '�️',
      'dessert': '🍰',
      'beverage': '🥤',
      'soup': '�',
      'salad': '🥙',
      'pasta': '🍝',
      'pizza': '🍕',
      'burger': '🍔',
      'sandwich': '🥪',
      'snacks': '🍿',
      'seafood': '🦐',
      'vegetarian': '�',
      'vegan': '🌱',
      'gluten-free': '🌾',
      'breakfast': '🥞',
      'lunch': '🍱',
      'dinner': '🍽️',
      'fast food': '�',
      'healthy': '🥗'
    };
    
    const dynamicCategories = [
      { id: 'all', name: 'All', icon: <Utensils size={18} /> }
    ];
    
    Array.from(uniqueCategories).sort().forEach(category => {
      const icon = categoryIcons[category.toLowerCase()] || '�';
      dynamicCategories.push({
        id: category.toLowerCase(),
        name: category,
        icon: icon
      });
    });
    
    return dynamicCategories;
  };

  const categories = getDynamicCategories();
  
  // Handle category selection
  const handleCategoryChange = (categoryName) => {
    setActiveCategory(categoryName);
    // Clear search query and search results when changing categories
    setSearchQuery('');
    setSearchResults(null);
  };

  // Enhanced search handler
  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    
    // Filter both restaurants and dishes
    const filteredRestaurants = allRestaurants?.filter(restaurant => 
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisine?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.description?.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];
    
    const filteredDishes = allDishes?.filter(dish => 
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.cuisine?.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];
    
    setSearchResults({
      restaurants: filteredRestaurants,
      dishes: filteredDishes
    });
    
    setIsSearching(false);
  };
  
  // Clear search results when search query is emptied
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults(null);
    }
  }, [searchQuery]);
  
  // Clear search when category changes to All
  useEffect(() => {
    if (activeCategory === 'All' && !searchQuery) {
      setSearchResults(null);
    }
  }, [activeCategory, searchQuery]);

  // Debounced search for real-time feedback
  const debouncedSearch = useCallback(
    debounce((query) => {
      if (!query.trim()) {
        setSearchResults(null);
        return;
      }
      
      setIsSearching(true);
      
      // Filter both restaurants and dishes
      const filteredRestaurants = allRestaurants?.filter(restaurant => 
        restaurant.name.toLowerCase().includes(query.toLowerCase()) ||
        restaurant.cuisine?.toLowerCase().includes(query.toLowerCase()) ||
        restaurant.description?.toLowerCase().includes(query.toLowerCase())
      ) || [];
      
      const filteredDishes = allDishes?.filter(dish => 
        dish.name.toLowerCase().includes(query.toLowerCase()) ||
        dish.description?.toLowerCase().includes(query.toLowerCase()) ||
        dish.category?.toLowerCase().includes(query.toLowerCase()) ||
        dish.cuisine?.toLowerCase().includes(query.toLowerCase())
      ) || [];
      
      setSearchResults({
        restaurants: filteredRestaurants,
        dishes: filteredDishes
      });
      
      setIsSearching(false);
    }, 300),
    [allRestaurants, allDishes]
  );

  // Debounce function
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Update search as user types (delayed by debounce)
  useEffect(() => {
    if (searchQuery.length >= 2) {
      debouncedSearch(searchQuery);
    } else if (searchQuery === '') {
      setSearchResults(null);
    }
  }, [searchQuery, debouncedSearch]);

  // Scroll to bottom of chat when new messages arrive
  useEffect(() => {
    if (chatEndRef.current && isChatOpen) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  // Handle sending a message to the chat
  const handleSendMessage = async (e) => {
    e?.preventDefault();
    
    if (!currentMessage.trim() && !e.currentTarget?.dataset?.option) return;
    
    const messageText = e.currentTarget?.dataset?.option || currentMessage;
    
    // Add user message to chat
    const userMessageId = Date.now();
    setChatMessages(prev => [
      ...prev, 
      { id: userMessageId, type: 'user', text: messageText }
    ]);
    setCurrentMessage('');
    setIsProcessing(true);
    
    try {
      // Call the Gemini API
      const botResponse = await generateFoodResponse(messageText);
      
      setChatMessages(prev => [
        ...prev, 
        { 
          id: Date.now(), 
          type: 'bot', 
          text: botResponse.text,
          options: botResponse.options,
          restaurants: botResponse.restaurants
        }
      ]);
      
      setIsProcessing(false);
    } catch (error) {
      console.error('Error processing message with Gemini API:', error);
      setChatMessages(prev => [
        ...prev, 
        { id: Date.now(), type: 'bot', text: 'Sorry, I encountered an error. Please try again later.' }
      ]);
      setIsProcessing(false);
    }
  };

  // Handle option button click
  const handleOptionClick = (optionText) => {
    const eventObj = { 
      preventDefault: () => {},
      currentTarget: { 
        dataset: { option: optionText } 
      }
    };
    handleSendMessage(eventObj);
  };

  // Toggle chat open/closed
  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section - Optimized */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center z-0"
          style={{ 
            backgroundImage: 'url("https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=2070&q=80")',
            filter: 'brightness(0.6)'
          }}
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-background z-10"></div>
        
        {/* Simplified Decorative Elements - Static for Performance */}
        <div className="absolute inset-0 z-15 pointer-events-none">
          {/* Static Pizza */}
          <div className="absolute top-20 left-10 w-16 h-16 md:w-20 md:h-20 opacity-60">
            <div className="w-full h-full bg-gradient-to-br from-orange-400 to-red-500 rounded-full shadow-lg flex items-center justify-center text-2xl md:text-3xl transform rotate-12">
              🍕
            </div>
          </div>

          {/* Static Burger */}
          <div className="absolute top-32 right-16 w-18 h-18 md:w-22 md:h-22 opacity-60">
            <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full shadow-lg flex items-center justify-center text-2xl md:text-3xl transform -rotate-12">
              🍔
            </div>
          </div>

          {/* Static Taco */}
          <div className="absolute bottom-20 right-32 w-15 h-15 md:w-19 md:h-19 opacity-50">
            <div className="w-full h-full bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full shadow-lg flex items-center justify-center text-xl md:text-2xl transform -rotate-45">
              🌮
            </div>
          </div>

          {/* Static Donut */}
          <div className="absolute top-48 left-1/4 w-14 h-14 md:w-18 md:h-18 opacity-55">
            <div className="w-full h-full bg-gradient-to-br from-pink-400 to-purple-500 rounded-full shadow-lg flex items-center justify-center text-xl md:text-2xl">
              🍩
            </div>
          </div>

          {/* Static Coffee Cup */}
          <div className="absolute top-40 right-1/4 w-13 h-13 md:w-17 md:h-17 opacity-50">
            <div className="w-full h-full bg-gradient-to-br from-amber-600 to-brown-700 rounded-full shadow-lg flex items-center justify-center text-lg md:text-xl">
              ☕
            </div>
          </div>

          {/* Static Ice Cream */}
          <div className="absolute bottom-40 left-1/3 w-12 h-12 md:w-16 md:h-16 opacity-45">
            <div className="w-full h-full bg-gradient-to-br from-pink-300 to-purple-400 rounded-full shadow-lg flex items-center justify-center text-lg md:text-xl transform rotate-15">
              🍦
            </div>
          </div>

          {/* Static Cake */}
          <div className="absolute top-60 right-1/3 w-11 h-11 md:w-15 md:h-15 opacity-40">
            <div className="w-full h-full bg-gradient-to-br from-yellow-200 to-pink-300 rounded-full shadow-lg flex items-center justify-center text-sm md:text-lg transform -rotate-20">
              🎂
            </div>
          </div>

          {/* Static Hotdog */}
          <div className="absolute bottom-60 right-20 w-13 h-13 md:w-17 md:h-17 opacity-50">
            <div className="w-full h-full bg-gradient-to-br from-red-400 to-yellow-500 rounded-full shadow-lg flex items-center justify-center text-lg md:text-xl transform rotate-30">
              🌭
            </div>
          </div>

          {/* Static Sandwich */}
          <div className="absolute top-80 left-16 w-12 h-12 md:w-16 md:h-16 opacity-45">
            <div className="w-full h-full bg-gradient-to-br from-amber-400 to-orange-500 rounded-full shadow-lg flex items-center justify-center text-lg md:text-xl transform -rotate-10">
              🥪
            </div>
          </div>

          {/* Static Popcorn */}
          <div className="absolute bottom-80 left-1/4 w-10 h-10 md:w-14 md:h-14 opacity-40">
            <div className="w-full h-full bg-gradient-to-br from-yellow-300 to-red-400 rounded-full shadow-lg flex items-center justify-center text-sm md:text-lg transform rotate-25">
              🍿
            </div>
          </div>

          {/* Static Pretzel */}
          <div className="absolute top-96 right-1/5 w-11 h-11 md:w-15 md:h-15 opacity-35">
            <div className="w-full h-full bg-gradient-to-br from-amber-600 to-brown-500 rounded-full shadow-lg flex items-center justify-center text-sm md:text-lg transform -rotate-35">
              🥨
            </div>
          </div>

          {/* Static French Fries */}
          <div className="absolute bottom-100 right-1/6 w-12 h-12 md:w-16 md:h-16 opacity-45">
            <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-red-500 rounded-full shadow-lg flex items-center justify-center text-lg md:text-xl transform rotate-40">
              🍟
            </div>
          </div>

          {/* Simple floating animation for just one element */}
          <motion.div
            className="absolute bottom-32 left-20 w-14 h-14 md:w-18 md:h-18 opacity-70"
            animate={{ 
              y: [0, -10, 0]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div className="w-full h-full bg-gradient-to-br from-green-400 to-teal-500 rounded-full shadow-lg flex items-center justify-center text-xl md:text-2xl transform rotate-45">
              🍣
            </div>
          </motion.div>
        </div>

        <div className="container mx-auto px-4 relative z-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-white max-w-3xl mx-auto"
          >
            {/* Optimized Title - Reduced Animations */}
            <motion.h1 
              className="text-4xl md:text-6xl font-bold mb-6 drop-shadow-md relative text-white"
              style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.8), 4px 4px 8px rgba(0,0,0,0.6)',
                filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.9))'
              }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              Delicious Food, 
              <br />
              <span 
                className="relative inline-block text-gray-300"
                style={{
                  color: '#c0c0c0',
                  textShadow: '0 0 10px rgba(192, 192, 192, 0.6), 0 0 20px rgba(192, 192, 192, 0.4)',
                  filter: 'drop-shadow(0 0 8px rgba(192, 192, 192, 0.5))'
                }}
              >
                Delivered Fast
                {/* Simplified sparkle - no rotation */}
                <motion.span
                  className="absolute -top-2 -right-2 text-yellow-300 text-lg"
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.7, 1, 0.7]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  ✨
                </motion.span>
              </span>
            </motion.h1>
            
            <p className="text-xl md:text-2xl mb-8 drop-shadow-md">
              Order from the best restaurants in your area with just a few clicks
            </p>
            
            <form onSubmit={handleSearch} className="relative w-full max-w-xl mx-auto">
              <motion.input
                type="text"
                placeholder="Search for restaurants, cuisines, or dishes..."
                className="w-full py-4 px-6 pr-16 rounded-full bg-white/90 text-black focus:outline-none focus:ring-2 focus:ring-eatsy-primary shadow-lg text-lg backdrop-blur-sm"
                style={{ color: '#000000' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search for food or restaurants"
                whileFocus={{ scale: 1.02, boxShadow: "0 0 20px rgba(255,107,107,0.3)" }}
                transition={{ duration: 0.2 }}
              />
              <button 
                type="submit" 
                className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-eatsy-primary text-white p-2 rounded-full hover:bg-eatsy-primary/90 transition-colors hover:scale-110"
                aria-label="Search"
                disabled={isSearching}
              >
                {isSearching ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Search size={24} />
                )}
              </button>
            </form>
            
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <span className="text-white/80 mr-2 mt-1">Popular:</span>
              {['Pizza', 'Sushi', 'Burgers', 'Vegan'].map((item) => (
                <motion.button 
                  key={item}
                  onClick={() => setSearchQuery(item)}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full text-white transition-all"
                  whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.3)" }}
                  whileTap={{ scale: 0.95 }}
                >
                  {item}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
        
        {/* Enhanced Decorative floating elements with 3D effect */}
        <motion.div 
          className="absolute -bottom-16 -left-16 w-64 h-64 bg-eatsy-primary/30 rounded-full blur-3xl z-0"
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute -top-16 -right-16 w-64 h-64 bg-eatsy-accent/20 rounded-full blur-3xl z-0"
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
        
        {/* Animated GIF-like Loading Spinner for background ambiance */}
        <motion.div
          className="absolute top-1/2 left-16 w-8 h-8 hidden md:block"
          animate={{ rotate: 360 }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <div className="w-full h-full rounded-full border-2 border-orange-400 border-t-transparent"></div>
        </motion.div>
        
        <motion.div
          className="absolute bottom-1/3 right-20 w-6 h-6 hidden md:block"
          animate={{ rotate: -360 }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <div className="w-full h-full rounded-full border-2 border-yellow-400 border-b-transparent"></div>
        </motion.div>
      </section>
      
      {/* How It Works Section */}
      <section className="py-20 container mx-auto px-4 relative overflow-hidden">
        {/* Background animated elements */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-10 left-10 w-32 h-32 bg-gradient-to-br from-orange-200/20 to-red-200/20 rounded-full blur-xl"
            animate={{ 
              x: [0, 50, 0],
              y: [0, -30, 0],
              scale: [1, 1.2, 1]
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div
            className="absolute bottom-10 right-10 w-40 h-40 bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full blur-xl"
            animate={{ 
              x: [0, -40, 0],
              y: [0, 20, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2
            }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-14 relative z-10"
        >
          <motion.h2 
            className="text-3xl md:text-4xl font-bold mb-4 relative"
            initial={{ y: 30, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            How It Works
            {/* Decorative elements */}
            <motion.span
              className="absolute -top-4 -right-4 text-2xl"
              animate={{ 
                rotate: [0, 20, -20, 0],
                scale: [1, 1.2, 1]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              🚀
            </motion.span>
          </motion.h2>
          <motion.p 
            className="text-muted-foreground max-w-2xl mx-auto"
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            Ordering your favorite food has never been easier with our simple 3-step process
          </motion.p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          {[
            { 
              icon: <Search className="w-12 h-12 text-eatsy-primary" />,
              title: "Browse Restaurants",
              description: "Explore hundreds of menus to find exactly what you're craving",
              emoji: "🔍",
              color: "from-blue-400 to-blue-600"
            },
            { 
              icon: <Utensils className="w-12 h-12 text-eatsy-primary" />,
              title: "Choose Your Meal",
              description: "Select your favorite dishes and customize them to your taste",
              emoji: "🍽️",
              color: "from-green-400 to-green-600"
            },
            { 
              icon: <Clock className="w-12 h-12 text-eatsy-primary" />,
              title: "Fast Delivery",
              description: "Get your food delivered to your doorstep in no time",
              emoji: "⚡",
              color: "from-orange-400 to-orange-600"
            }
          ].map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50, rotateX: 20 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -10, 
                rotateX: 5,
                scale: 1.02,
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)"
              }}
              className="glass p-8 rounded-xl text-center hover:shadow-lg transition-all group relative overflow-hidden cursor-pointer"
              style={{
                transformStyle: 'preserve-3d',
                perspective: '1000px'
              }}
            >
              {/* Background gradient animation */}
              <motion.div
                className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                initial={false}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
              
              {/* Step number */}
              <motion.div 
                className="absolute top-4 right-4 w-8 h-8 bg-eatsy-primary/20 rounded-full flex items-center justify-center text-sm font-bold text-eatsy-primary"
                whileHover={{ scale: 1.2, rotate: 360 }}
                transition={{ duration: 0.3 }}
              >
                {index + 1}
              </motion.div>

              {/* 3D Icon container */}
              <motion.div 
                className="mb-6 rounded-full w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center mx-auto relative overflow-hidden shadow-lg"
                whileHover={{ 
                  scale: 1.15, 
                  rotateY: 180,
                  boxShadow: "0 20px 40px -12px rgba(0, 0, 0, 0.3)"
                }}
                transition={{ duration: 0.4 }}
                style={{
                  transformStyle: 'preserve-3d'
                }}
              >
                {/* Front face */}
                <motion.div 
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  {step.icon}
                </motion.div>
                
                {/* Back face */}
                <motion.div 
                  className="absolute inset-0 flex items-center justify-center text-3xl"
                  style={{ 
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)'
                  }}
                >
                  {step.emoji}
                </motion.div>

                {/* Floating particles */}
                <motion.div
                  className="absolute inset-0"
                  animate={{
                    background: [
                      'radial-gradient(circle at 20% 80%, rgba(255,107,107,0.3) 0%, transparent 50%)',
                      'radial-gradient(circle at 80% 20%, rgba(255,107,107,0.3) 0%, transparent 50%)',
                      'radial-gradient(circle at 40% 40%, rgba(255,107,107,0.3) 0%, transparent 50%)'
                    ]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </motion.div>

              <motion.h3 
                className="text-xl font-bold mb-3 group-hover:text-eatsy-primary transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                {step.title}
              </motion.h3>
              
              <motion.p 
                className="text-muted-foreground group-hover:text-foreground transition-colors"
                initial={{ opacity: 0.8 }}
                whileHover={{ opacity: 1 }}
              >
                {step.description}
              </motion.p>

              {/* Hover effect overlay */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-t from-eatsy-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                initial={false}
              />

              {/* Connection line to next step */}
              {index < 2 && (
                <motion.div
                  className="absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-eatsy-primary/50 to-transparent hidden md:block"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: (index + 1) * 0.3 }}
                  viewport={{ once: true }}
                >
                  <motion.div
                    className="absolute right-0 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-eatsy-primary rounded-full"
                    animate={{ 
                      scale: [1, 1.3, 1],
                      opacity: [0.7, 1, 0.7]
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </section>
      
      {/* Search Results */}
      {searchResults && (
        <section className="py-12 container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold">
                {isSearching ? 
                  <span className="flex items-center">
                    Searching
                    <span className="ml-2 flex space-x-1">
                      <span className="animate-bounce delay-0 h-2 w-2 bg-eatsy-primary rounded-full"></span>
                      <span className="animate-bounce delay-150 h-2 w-2 bg-eatsy-primary rounded-full"></span>
                      <span className="animate-bounce delay-300 h-2 w-2 bg-eatsy-primary rounded-full"></span>
                    </span>
                  </span> : 
                  `Results for "${searchQuery}"`
                }
              </h2>
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults(null);
                  setActiveCategory('All'); // Reset category when clearing search
                }}
                className="text-eatsy-primary hover:underline flex items-center"
              >
                Clear search <X size={16} className="ml-1" />
              </button>
            </div>
            
            {/* Restaurant results */}
            {searchResults.restaurants.length > 0 && (
              <div className="mb-12">
                <h3 className="text-xl font-semibold mb-4">Restaurants ({searchResults.restaurants.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {searchResults.restaurants.map((restaurant) => (
                    <motion.div
                      key={restaurant._id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <RestaurantCard restaurant={restaurant} />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Dish results */}
            {searchResults.dishes.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Dishes ({searchResults.dishes.length})</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {searchResults.dishes.map((dish, index) => (
                    <motion.div
                      key={dish._id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      viewport={{ once: true }}
                    >
                      <DishCard dish={dish} />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
            
            {/* No results message */}
            {searchResults.restaurants.length === 0 && searchResults.dishes.length === 0 && (
              <div className="glass p-8 rounded-xl text-center">
                <p>No restaurants or dishes found matching "{searchQuery}"</p>
                <p className="text-muted-foreground mt-2">Try a different search term or browse our featured items below.</p>
              </div>
            )}
          </motion.div>
        </section>
      )}
      
      {/* Active Category Filter Notice */}
      {activeCategory !== 'All' && (
        <section className="container mx-auto px-4 -mt-2 mb-6">
          <div className="flex items-center justify-between glass rounded-lg px-4 py-3">
            <p>
              Showing results for <span className="font-medium text-eatsy-primary">{activeCategory}</span> cuisine
            </p>
            <button 
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="text-sm text-eatsy-primary hover:underline flex items-center gap-1"
            >
              Clear filter <X size={14} />
            </button>
          </div>
        </section>
      )}
      
      {/* Brand For You Section */}
      <section className="py-16 container mx-auto px-4">
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Brand For You</h2>
              <p className="text-muted-foreground text-lg">Browse out top brands here to discover different food cuisine.</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
                <ChevronRight size={20} className="rotate-180" />
              </button>
              <button className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-6">
            {[
              { name: "La Pino'z", logo: "🍕", bgColor: "bg-amber-100" },
              { name: "Mc'd", logo: "🍔", bgColor: "bg-orange-100" },
              { name: "Starbucks", logo: "☕", bgColor: "bg-green-100" },
              { name: "Pizza Hut", logo: "🍕", bgColor: "bg-red-100" },
              { name: "Wendy's", logo: "🍔", bgColor: "bg-red-100" },
              { name: "Burger King", logo: "🍔", bgColor: "bg-yellow-100" },
              { name: "Subway", logo: "🥪", bgColor: "bg-green-100" },
              { name: "Domino's", logo: "🍕", bgColor: "bg-blue-100" }
            ].map((brand, index) => (
              <motion.div
                key={brand.name}
                className="flex flex-col items-center p-4 rounded-2xl hover:shadow-lg transition-all duration-300 cursor-pointer bg-white border border-gray-100"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className={`${brand.bgColor} w-16 h-16 rounded-full flex items-center justify-center mb-3 border-2 border-white shadow-sm`}>
                  <span className="text-2xl">{brand.logo}</span>
                </div>
                <h3 className="text-sm font-medium text-gray-800 text-center">{brand.name}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Featured Restaurants */}
      <section className="py-12 container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold">
              {activeCategory !== 'All' ? `${activeCategory} Restaurants` : 'Featured Restaurants'}
            </h2>
            <p className="text-muted-foreground">
              {activeCategory !== 'All' ? `Best ${activeCategory.toLowerCase()} restaurants` : 'Our best picks for this week'}
            </p>
          </div>
 
        </div>
        
        {restaurantsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, index) => (
              <div key={`restaurant-skeleton-${index}`} className="glass rounded-xl overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredFeaturedRestaurants?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFeaturedRestaurants.map((restaurant, index) => (
              <motion.div
                key={restaurant._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <RestaurantCard restaurant={restaurant} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="glass p-8 rounded-xl text-center">
            <p>
              {activeCategory !== 'All' 
                ? `No ${activeCategory} restaurants available at the moment.`
                : 'No featured restaurants available at the moment.'}
            </p>
          </div>
        )}
      </section>
      
      {/* Categories Section - Dynamic Design */}
      <section className="py-16 container mx-auto px-4">
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Categories</h2>
              <p className="text-muted-foreground text-lg">Browse out top categories here to discover different food cuisine.</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
                <ChevronRight size={20} className="rotate-180" />
              </button>
              <button className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {/* All Categories Button */}
            <motion.div
              className={`${activeCategory === 'All' ? 'bg-eatsy-primary/10 border-eatsy-primary' : 'bg-gray-50 border-gray-200'} rounded-2xl p-6 cursor-pointer hover:shadow-lg transition-all duration-300 border-2`}
              onClick={() => handleCategoryChange('All')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className={`${activeCategory === 'All' ? 'bg-eatsy-primary/20' : 'bg-gray-200'} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                <Utensils size={24} className={activeCategory === 'All' ? 'text-eatsy-primary' : 'text-gray-600'} />
              </div>
              <h3 className={`text-center font-semibold ${activeCategory === 'All' ? 'text-eatsy-primary' : 'text-gray-800'}`}>All</h3>
            </motion.div>

            {/* Dynamic Categories from Database */}
            {categories.slice(1).map((category) => {
              const categoryColors = {
                'pizza': { bgColor: 'bg-orange-50', iconBg: 'bg-orange-100', borderColor: 'border-orange-200', activeColor: 'bg-orange-100 border-orange-400', textColor: 'text-orange-700' },
                'chicken': { bgColor: 'bg-yellow-50', iconBg: 'bg-yellow-100', borderColor: 'border-yellow-200', activeColor: 'bg-yellow-100 border-yellow-400', textColor: 'text-yellow-700' },
                'burger': { bgColor: 'bg-red-50', iconBg: 'bg-red-100', borderColor: 'border-red-200', activeColor: 'bg-red-100 border-red-400', textColor: 'text-red-700' },
                'fries': { bgColor: 'bg-yellow-50', iconBg: 'bg-yellow-100', borderColor: 'border-yellow-200', activeColor: 'bg-yellow-100 border-yellow-400', textColor: 'text-yellow-700' },
                'burrito': { bgColor: 'bg-green-50', iconBg: 'bg-green-100', borderColor: 'border-green-200', activeColor: 'bg-green-100 border-green-400', textColor: 'text-green-700' },
                'dessert': { bgColor: 'bg-pink-50', iconBg: 'bg-pink-100', borderColor: 'border-pink-200', activeColor: 'bg-pink-100 border-pink-400', textColor: 'text-pink-700' },
                'appetizer': { bgColor: 'bg-green-50', iconBg: 'bg-green-100', borderColor: 'border-green-200', activeColor: 'bg-green-100 border-green-400', textColor: 'text-green-700' },
                'main course': { bgColor: 'bg-blue-50', iconBg: 'bg-blue-100', borderColor: 'border-blue-200', activeColor: 'bg-blue-100 border-blue-400', textColor: 'text-blue-700' },
                'beverage': { bgColor: 'bg-purple-50', iconBg: 'bg-purple-100', borderColor: 'border-purple-200', activeColor: 'bg-purple-100 border-purple-400', textColor: 'text-purple-700' },
                'pasta': { bgColor: 'bg-amber-50', iconBg: 'bg-amber-100', borderColor: 'border-amber-200', activeColor: 'bg-amber-100 border-amber-400', textColor: 'text-amber-700' }
              };
              
              const colors = categoryColors[category.name.toLowerCase()] || { 
                bgColor: 'bg-gray-50', 
                iconBg: 'bg-gray-100', 
                borderColor: 'border-gray-200', 
                activeColor: 'bg-gray-100 border-gray-400', 
                textColor: 'text-gray-700' 
              };

              const isActive = activeCategory === category.name;
              
              return (
                <motion.div
                  key={category.id}
                  className={`${isActive ? colors.activeColor : `${colors.bgColor} ${colors.borderColor}`} rounded-2xl p-6 cursor-pointer hover:shadow-lg transition-all duration-300 border-2`}
                  onClick={() => handleCategoryChange(category.name)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className={`${isActive ? colors.iconBg : colors.iconBg} w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <span className="text-3xl">{category.icon}</span>
                  </div>
                  <h3 className={`text-center font-semibold ${isActive ? colors.textColor : 'text-gray-800'}`}>
                    {category.name}
                  </h3>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
      
      {/* Featured Dishes with Improved Layout */}
      <section className="py-12 container mx-auto px-4">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold">
              {activeCategory !== 'All' ? `${activeCategory} Dishes` : 'Popular Dishes'}
            </h2>
            <p className="text-muted-foreground">
              {activeCategory !== 'All' ? `Best ${activeCategory.toLowerCase()} dishes` : 'Most ordered this week'}
            </p>
          </div>
  
        </div>
        
        {dishesLoading || allDishesLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[...Array(5)].map((_, index) => (
              <div key={`dish-skeleton-${index}`} className="glass rounded-xl overflow-hidden animate-pulse">
                <div className="h-40 bg-gray-200"></div>
                <div className="p-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : displayDishes?.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {displayDishes.map((dish, index) => (
              <motion.div
                key={dish._id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                viewport={{ once: true }}
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)"
                }}
              >
                <DishCard dish={dish} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="glass p-8 rounded-xl text-center">
            <p>
              {activeCategory !== 'All' 
                ? `No ${activeCategory} dishes available at the moment.`
                : 'No dishes available at the moment.'}
            </p>
          </div>
        )}
      </section>
      
      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Customer Love</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Don't just take our word for it. Here's what our happy customers have to say.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                text: "The best food delivery app I've ever used! Quick, reliable, and the food always arrives hot.",
                name: "Sarah Johnson",
                role: "Food Enthusiast"
              },
              {
                text: "Eatsy has completely changed the way I order food. The variety of restaurants is amazing!",
                name: "Michael Chen",
                role: "Busy Professional"
              },
              {
                text: "I love the user interface and how easy it is to find exactly what I'm craving. 5 stars!",
                name: "Jessica Williams",
                role: "Regular Customer"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="glass p-8 rounded-xl relative"
              >
                <div className="absolute -top-5 -left-2 text-5xl text-eatsy-primary opacity-30">"</div>
                <div className="relative z-10">
                  <p className="italic mb-6">{testimonial.text}</p>
                  <div className="flex items-center mt-4">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mr-3">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* App Download CTA */}
      <section className="py-20 container mx-auto px-4">
        <div className="glass rounded-2xl overflow-hidden relative">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-cover bg-center hidden md:block"
               style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&auto=format&fit=crop&w=1080&q=80")' }}>
          </div>
          <div className="md:w-1/2 p-12 md:p-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Get the Eatsy App</h2>
              <p className="text-lg mb-8">
                Download our mobile app for a better experience. Order food, track delivery, and get exclusive deals on the go.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="btn-primary px-8 py-3 flex items-center justify-center gap-2">
                  <span>App Store</span>
                </button>
                <button className="btn-outline px-8 py-3 flex items-center justify-center gap-2">
                  <span>Google Play</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* Chat Craving Button and Chat Interface */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-16 right-0 w-80 h-[450px] bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col"
              style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
            >
              {/* Chat Header */}
              <div className="bg-blue-600 text-white p-4 flex items-center">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center mr-3">
                  <img 
                    src="/botpenguin-logo.svg" 
                    alt="BotPenguin" 
                    className="w-6 h-6"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>';
                      e.target.style.color = '#1E88E5';
                    }}
                  />
                </div>
                <div>
                  <h3 className="font-medium">BotPenguin</h3>
                  <p className="text-xs opacity-80">Food Assistant</p>
                </div>
                <button 
                  onClick={toggleChat}
                  className="ml-auto text-white hover:bg-blue-700 rounded-full p-1"
                >
                  <X size={18} />
                </button>
              </div>
              
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
                <div className="space-y-4">
                  {chatMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-3 ${
                          message.type === 'user'
                            ? 'bg-blue-600 text-white rounded-br-none'
                            : 'bg-white shadow-md text-black rounded-bl-none'
                        }`}
                      >
                        {message.type === 'bot' && (
                          <div className="flex items-center mb-2">
                            <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center mr-2">
                              <img 
                                src="/botpenguin-logo.svg" 
                                alt="BotPenguin" 
                                className="w-4 h-4"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>';
                                }}
                              />
                            </div>
                            <span className="text-xs font-medium text-black">BotPenguin</span>
                          </div>
                        )}
                        <p className="text-sm">{message.text}</p>
                        
                        {/* Restaurant Recommendations */}
                        {message.restaurants && (
                          <div className="mt-3 space-y-2">
                            {message.restaurants.map((restaurant, idx) => (
                              <div key={idx} className="bg-white border rounded-md overflow-hidden shadow-sm">
                                <img 
                                  src={restaurant.image} 
                                  alt={restaurant.name}
                                  className="w-full h-24 object-cover" 
                                />
                                <div className="p-2">
                                  <div className="flex justify-between items-center">
                                    <h4 className="font-medium text-sm text-black">{restaurant.name}</h4>
                                    <span className="text-xs bg-green-100 text-green-800 px-1.5 py-0.5 rounded-full flex items-center">
                                      <span className="mr-1">★</span>{restaurant.rating}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500">{restaurant.cuisine}</p>
                                  <button className="mt-1 text-xs text-blue-600 hover:underline flex items-center">
                                    View menu <ExternalLink size={10} className="ml-1" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {/* Quick Reply Options */}
                        {message.options && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {message.options.map((option) => (
                              <button
                                key={option.id}
                                data-option={option.text}
                                onClick={() => handleOptionClick(option.text)}
                                className="bg-blue-100 hover:bg-blue-200 text-black text-xs py-1 px-2 rounded-full transition-colors"
                              >
                                {option.text}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {isProcessing && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] bg-white rounded-lg p-3 shadow-md rounded-bl-none">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-150"></div>
                          <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce delay-300"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              </div>
              
              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="border-t p-3 bg-white flex">
                <input
                  type="text"
                  placeholder="Type your food craving..."
                  className="flex-1 border rounded-l-full py-2 px-4 focus:outline-none focus:ring-1 focus:ring-blue-600 text-black"
                  style={{ color: '#000000' }}
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  disabled={isProcessing}
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white rounded-r-full px-4 hover:bg-blue-700 disabled:opacity-50"
                  disabled={isProcessing || !currentMessage.trim()}
                >
                  <Send size={18} />
                </button>
              </form>
              
              {/* Chat Footer */}
              <div className="p-2 bg-slate-50 border-t text-center text-xs text-gray-700">
                Powered by <span className="font-medium">BotPenguin</span> & Gemini AI
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <motion.button
          onClick={toggleChat}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-blue-600 text-white rounded-full p-4 shadow-lg flex items-center gap-2"
        >
          {isChatOpen ? <X size={20} /> : (
            <>
              <MessageCircle size={20} />
              
            </>
          )}
        </motion.button>
      </div>
      
    </div>
  );
};

export default Home;
