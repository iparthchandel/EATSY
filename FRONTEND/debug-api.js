// Debug script to check API configuration
console.log('=== API Configuration Debug ===');
console.log('Environment:', import.meta.env.MODE);
console.log('VITE_API_URL:', import.meta.env.VITE_API_URL);
console.log('DEV mode:', import.meta.env.DEV);
console.log('PROD mode:', import.meta.env.PROD);

// Import your API configuration
import { api } from './src/lib/api.js';

console.log('API Base URL:', api.defaults.baseURL);
console.log('API Timeout:', api.defaults.timeout);

// Test API connectivity
const testAPI = async () => {
  try {
    console.log('Testing API connection...');
    const response = await api.get('/test');
    console.log('✅ API connection successful');
  } catch (error) {
    console.log('❌ API connection failed:', error.message);
    console.log('Full error:', error);
  }
};

// Run test if this script is executed directly
if (typeof window !== 'undefined') {
  testAPI();
}
