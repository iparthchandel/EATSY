import axios from 'axios';
import { getToken } from './auth';

// Determine the API URL based on environment
const getApiUrl = () => {
  // Check if we're in development and have a local backend running
  const isDev = import.meta.env.DEV;
  const envApiUrl = import.meta.env.VITE_API_URL;
  
  if (envApiUrl) {
    return envApiUrl;
  }
  
  // Default to production backend
  return 'https://eatsy-v4-backend.onrender.com/api';
};

// Create an axios instance
const api = axios.create({
  baseURL: getApiUrl(),
  timeout: 8000, // Increased timeout for Render cold starts
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log all API errors
    console.error('API Error:', error.response?.data || error.message);
    
    // Handle specific error types
    if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
      console.log('API request timed out - backend might be cold starting');
    } else if (error.response?.status === 401) {
      // Handle unauthorized errors - could redirect to login
      console.log('User session expired or unauthorized');
    } else if (!error.response && error.request) {
      // Network error
      console.log('Network error - backend might be unavailable');
    }
    
    return Promise.reject(error);
  }
);

export { api };

// User/Profile API methods
export const userAPI = {
  // Update user profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get user profile
  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

// Orders API methods
export const ordersAPI = {
  // Get user orders
  getUserOrders: async () => {
    try {
      const response = await api.get('/orders/myorders');
      return { orders: response.data };
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Get order by ID
  getOrderById: async (orderId) => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

// Addresses API methods
export const addressesAPI = {
  // Get user addresses
  getUserAddresses: async () => {
    try {
      const response = await api.get('/addresses');
      return { addresses: response.data };
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Add new address
  addAddress: async (addressData) => {
    try {
      const response = await api.post('/addresses', addressData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Update address
  updateAddress: async (addressId, addressData) => {
    try {
      const response = await api.put(`/addresses/${addressId}`, addressData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Delete address
  deleteAddress: async (addressId) => {
    try {
      const response = await api.delete(`/addresses/${addressId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

// Favorites API methods
export const favoritesAPI = {
  // Get user favorites
  getUserFavorites: async () => {
    try {
      const response = await api.get('/favorites');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Add to favorites
  addFavorite: async (dishId, restaurantId) => {
    try {
      const response = await api.post('/favorites', { dishId, restaurantId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Remove from favorites
  removeFavorite: async (dishId) => {
    try {
      const response = await api.delete(`/favorites/${dishId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Toggle favorite status
  toggleFavorite: async (dishId, restaurantId) => {
    try {
      const response = await api.post('/favorites/toggle', { dishId, restaurantId });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // Check if dish is favorited
  checkFavorite: async (dishId) => {
    try {
      const response = await api.get(`/favorites/check/${dishId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};
