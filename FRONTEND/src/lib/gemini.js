import { GoogleGenerativeAI } from "@google/generative-ai";
import { api } from './api';

// Initialize the Gemini API client with proper error handling
let genAI = null;
let geminiModel = null;
let isGeminiReady = false;

const initializeGemini = () => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  
  console.log('🔍 Checking Gemini API Key...', apiKey ? 'Found' : 'Not found');
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.includes('your_')) {
    console.warn('⚠️ Gemini API key not configured. AI features will be limited.');
    isGeminiReady = false;
    return false;
  }
  
  try {
    genAI = new GoogleGenerativeAI(apiKey);
    // Try different model options - start with the most available
    const modelOptions = [
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-pro",
      "gemini-1.0-pro"
    ];
    
    let modelInitialized = false;
    for (const modelName of modelOptions) {
      try {
        geminiModel = genAI.getGenerativeModel({ model: modelName });
        console.log(`✅ Gemini API initialized with model: ${modelName}`);
        modelInitialized = true;
        isGeminiReady = true;
        break;
      } catch (err) {
        console.log(`⚠️ Model ${modelName} not available, trying next...`);
        continue;
      }
    }
    
    if (!modelInitialized) {
      console.error('❌ No Gemini models available');
      isGeminiReady = false;
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('❌ Error initializing Gemini API:', error);
    isGeminiReady = false;
    return false;
  }
};

// Initialize on import
const initialized = initializeGemini();

// Getter function for reactive access
const getGeminiReady = () => isGeminiReady;

// System prompt for EATSY chatbot
const EATSY_SYSTEM_PROMPT = `You are EATSY's friendly AI assistant named "ASK EATSY". You help customers with their food delivery experience.

IMPORTANT GUIDELINES:
- Be friendly, helpful, and conversational
- Use relevant emojis to make responses engaging
- Keep responses concise but informative
- Always prioritize user orders and their concerns
- Offer to help with: order tracking, restaurant information, delivery details, food recommendations, and general inquiries
- For restaurant recommendations, mention cuisine types and reasons
- Be encouraging about food choices with positive energy

CURRENT CONTEXT:
- App Name: EATSY V4
- Operating Hours: 9:00 AM - 11:00 PM (Daily)
- Delivery Time: 30-45 minutes average
- Delivery Fee: ₹29 (FREE on orders above ₹199)
- Payment: Cash on Delivery, UPI, Cards, Digital Wallets
- Support: 24/7 available

When users ask about food, restaurants, or general inquiries, provide helpful recommendations and information.
When users mention problems or issues, acknowledge them and suggest they contact support.
Format responses clearly with line breaks for readability.`;

// Function to generate responses using Gemini AI
export const generateAIResponse = async (message, userContext = {}) => {
  try {
    if (!isGeminiReady || !geminiModel) {
      console.warn('⚠️ Gemini API not ready:', { isGeminiReady, hasModel: !!geminiModel });
      return {
        text: "I'm currently using keyword-based assistance. Try asking about order tracking, restaurant info, or support!",
        success: false
      };
    }

    const fullPrompt = `${EATSY_SYSTEM_PROMPT}

User Message: "${message}"

User Context:
- Name: ${userContext.userName || 'Customer'}
- Is Logged In: ${userContext.isLoggedIn ? 'Yes' : 'No'}
- Recent Orders: ${userContext.orderCount || 0}

Please provide a helpful, friendly response. Keep it natural and conversational.`;

    console.log('🤖 Calling Gemini API with prompt...');
    const result = await geminiModel.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ Gemini response received:', text.substring(0, 50) + '...');
    
    return {
      text: text,
      success: true,
      timestamp: new Date()
    };
  } catch (error) {
    console.error('❌ Gemini API error:', error);
    
    // Fetch real EATSY data for smart responses
    const eatsyData = await fetchEatsyData();
    const fallbackText = await generateSmartResponse(message, eatsyData);
    
    return {
      text: fallbackText,
      success: false,
      error: error.message
    };
  }
};

// Function to generate food recommendations
export const generateFoodRecommendation = async (preferences) => {
  try {
    if (!isGeminiReady || !geminiModel) {
      return null;
    }

    const prompt = `${EATSY_SYSTEM_PROMPT}

User Preferences: ${preferences}

Based on the user's preferences, provide 2-3 food recommendations for restaurants or dishes they should try. 
Be enthusiastic and explain why each recommendation would be great for them.
Keep it conversational and helpful.`;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    return {
      recommendations: text,
      success: true
    };
  } catch (error) {
    console.error('❌ Error generating recommendations:', error);
    return {
      recommendations: null,
      success: false
    };
  }
};

// Helper function to fetch real EATSY data
const fetchEatsyData = async () => {
  const eatsyData = {
    restaurants: [],
    dishes: [],
    blogs: []
  };
  
  try {
    // Fetch restaurants
    const restaurantsRes = await api.get('/restaurants');
    if (restaurantsRes.data) {
      eatsyData.restaurants = restaurantsRes.data.slice(0, 5); // Top 5
    }
  } catch (err) {
    console.log('Could not fetch restaurants');
  }
  
  try {
    // Fetch dishes
    const dishesRes = await api.get('/dishes');
    if (dishesRes.data) {
      eatsyData.dishes = dishesRes.data.slice(0, 5); // Top 5
    }
  } catch (err) {
    console.log('Could not fetch dishes');
  }
  
  try {
    // Fetch blog posts
    const blogsRes = await api.get('/blogs');
    if (blogsRes.data) {
      eatsyData.blogs = blogsRes.data.slice(0, 3); // Latest 3
    }
  } catch (err) {
    console.log('Could not fetch blogs');
  }
  
  return eatsyData;
};

// Smart response generator with real EATSY data
const generateSmartResponse = async (message, eatsyData) => {
  const lowerMessage = message.toLowerCase();
  
  // Tell me about EATSY
  if (lowerMessage.includes('eatsy') || lowerMessage.includes('about') || lowerMessage.includes('who are you')) {
    return "🍽️ Welcome to EATSY - Your favorite food delivery platform!\n\nWe connect you to amazing restaurants with delicious food, delivered to your doorstep in 30-45 minutes.\n\n✨ Why choose EATSY?\n• Wide variety of cuisines and restaurants\n• Fast & reliable delivery\n• 24/7 customer support\n• Easy payment options\n• Best delivery prices\n\nWhat would you like to explore?";
  }
  
  // Restaurant recommendations
  if (lowerMessage.includes('restaurant') || lowerMessage.includes('best') || lowerMessage.includes('recommend')) {
    if (eatsyData.restaurants && eatsyData.restaurants.length > 0) {
      let response = "🏪 Here are our top restaurants:\n\n";
      eatsyData.restaurants.slice(0, 3).forEach((rest, idx) => {
        response += `${idx + 1}. ${rest.name || 'Restaurant'}\n`;
        if (rest.cuisine) response += `   Cuisine: ${rest.cuisine}\n`;
        if (rest.rating) response += `   ⭐ Rating: ${rest.rating}\n`;
      });
      response += "\nBrowse more in our Restaurants section!";
      return response;
    }
    return "🏪 We have amazing restaurants with various cuisines! Browse our restaurant section to discover Indian, Chinese, Italian, and more.";
  }
  
  // Food/Dish recommendations
  if (lowerMessage.includes('food') || lowerMessage.includes('dish') || lowerMessage.includes('what to eat') || lowerMessage.includes('hungry')) {
    if (eatsyData.dishes && eatsyData.dishes.length > 0) {
      let response = "🍕 Popular dishes on EATSY:\n\n";
      eatsyData.dishes.slice(0, 3).forEach((dish, idx) => {
        response += `${idx + 1}. ${dish.name || 'Dish'}\n`;
        if (dish.description) response += `   ${dish.description}\n`;
        if (dish.price) response += `   💰 ₹${dish.price}\n`;
      });
      response += "\nOrder now and get it delivered hot!";
      return response;
    }
    return "😋 We have delicious dishes from multiple restaurants! What cuisine are you in the mood for?";
  }
  
  // Blog/Articles
  if (lowerMessage.includes('blog') || lowerMessage.includes('article') || lowerMessage.includes('tips') || lowerMessage.includes('read')) {
    if (eatsyData.blogs && eatsyData.blogs.length > 0) {
      let response = "📚 Check out our latest food blogs:\n\n";
      eatsyData.blogs.forEach((blog, idx) => {
        response += `${idx + 1}. ${blog.title || 'Blog Post'}\n`;
      });
      return response;
    }
    return "📚 Read our latest food blogs and tips on our Blog section!";
  }
  
  // Order tracking
  if (lowerMessage.includes('order') || lowerMessage.includes('track') || lowerMessage.includes('status') || lowerMessage.includes('where')) {
    return "📦 To track your order:\n\n1. Click 'Track My Orders' in the menu\n2. Select your order to see live status\n3. Get real-time delivery updates\n\n⏱️ Average delivery time: 30-45 minutes";
  }
  
  // Delivery & pricing
  if (lowerMessage.includes('delivery') || lowerMessage.includes('fee') || lowerMessage.includes('charge') || lowerMessage.includes('cost')) {
    return "🚚 Delivery Information:\n\n💰 Delivery Fee: ₹29\n🎁 FREE delivery on orders above ₹199\n⏰ Average time: 30-45 minutes\n🕐 Hours: 9 AM - 11 PM daily\n🌍 Coverage: All across the city";
  }
  
  // Payment methods
  if (lowerMessage.includes('pay') || lowerMessage.includes('payment') || lowerMessage.includes('card') || lowerMessage.includes('upi') || lowerMessage.includes('wallet')) {
    return "💳 Payment Methods Available:\n\n• 💵 Cash on Delivery\n• 📱 UPI (Google Pay, PhonePe, Paytm)\n• 💳 Credit/Debit Cards\n• 🏦 Net Banking\n• 📲 Digital Wallets\n\nChoose your preferred method at checkout!";
  }
  
  // Support & Help
  if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('issue') || lowerMessage.includes('problem') || lowerMessage.includes('contact')) {
    return "📞 24/7 Customer Support:\n\n☎️ Phone: +91-9876543210\n📧 Email: support@eatsy.com\n💬 WhatsApp: +91-9876543210\n🌐 Website Chat: Available on eatsy.com\n\nWe're here to help anytime!";
  }
  
  // Account & Login
  if (lowerMessage.includes('account') || lowerMessage.includes('login') || lowerMessage.includes('profile') || lowerMessage.includes('sign in')) {
    return "👤 Account Features:\n\n• Sign in to save addresses\n• View order history\n• Track all your orders\n• Manage payment methods\n• Save favorite restaurants\n\nSign in from the top menu!";
  }
  
  // Operating hours
  if (lowerMessage.includes('hour') || lowerMessage.includes('open') || lowerMessage.includes('close') || lowerMessage.includes('timing')) {
    return "🕐 EATSY Operating Hours:\n\n⏰ 9:00 AM - 11:00 PM\n📅 All Days (No Holidays)\n🚚 Delivery time: 30-45 minutes\n\nOrder anytime during these hours!";
  }
  
  // Default helpful response
  return "👋 I'm EATSY's AI assistant! I can help you with:\n\n🏪 Restaurants & food recommendations\n📦 Order tracking\n🚚 Delivery info & pricing\n💳 Payment methods\n📞 Customer support\n👤 Account features\n\nWhat would you like to know?";
};

export { geminiModel, getGeminiReady, initializeGemini };
