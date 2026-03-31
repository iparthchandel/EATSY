import { api } from '../lib/api';
import { toast } from 'sonner';

export const AddressService = {
  // Get all addresses for current user
  getAddresses: async () => {
    try {
      console.log('Fetching addresses from API...'); // Debug log
      const response = await api.get('/addresses');
      console.log('API response:', response.data); // Debug log
      return response.data;
    } catch (error) {
      console.error('Error fetching addresses:', error);
      console.error('Error details:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
        url: error.config?.url
      });
      
      // Return mock addresses immediately on API failure
      console.log('API failed, returning mock addresses...');
      
      // Show user-friendly notification that demo data is being used
      toast.info('Using demo addresses - API temporarily unavailable', {
        duration: 5000,
        position: 'top-right'
      });
      
      const mockAddresses = [
        {
          _id: 'mock-1',
          type: 'home',
          label: 'Home',
          fullName: 'John Doe',
          phoneNumber: '+91 9876543210',
          addressLine1: '123 Main Street',
          addressLine2: 'Apartment 4B',
          landmark: 'Near Central Park',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          isDefault: true
        },
        {
          _id: 'mock-2',
          type: 'work',
          label: 'Office',
          fullName: 'John Doe',
          phoneNumber: '+91 9876543210',
          addressLine1: '456 Business District',
          addressLine2: 'Floor 15',
          landmark: 'Near Metro Station',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400002',
          isDefault: false
        },
        {
          _id: 'mock-3',
          type: 'other',
          label: 'Friend\'s Place',
          fullName: 'Jane Smith',
          phoneNumber: '+91 9876543211',
          addressLine1: '789 Residential Complex',
          addressLine2: 'Building C, Flat 201',
          landmark: 'Near Shopping Mall',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400003',
          isDefault: false
        }
      ];
      return mockAddresses;
    }
  },

  // Get address by ID
  getAddressById: async (id) => {
    try {
      const response = await api.get(`/addresses/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching address with id ${id}:`, error);
      throw error;
    }
  },

  // Create new address
  createAddress: async (addressData) => {
    try {
      const response = await api.post('/addresses', addressData);
      return response.data;
    } catch (error) {
      console.error('Error creating address:', error);
      
      // Return a mock address if API fails (for demo purposes)
      console.log('API failed, returning mock address for creation...');
      
      // Show user notification for demo mode
      toast.warning('Demo mode: Address saved locally only', {
        duration: 4000,
        position: 'top-right'
      });
      
      const mockAddress = {
        _id: `mock-${Date.now()}`,
        ...addressData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      return mockAddress;
    }
  },

  // Update address
  updateAddress: async (id, addressData) => {
    try {
      const response = await api.put(`/addresses/${id}`, addressData);
      return response.data;
    } catch (error) {
      console.error('Error updating address:', error);
      throw error;
    }
  },

  // Delete address
  deleteAddress: async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
    } catch (error) {
      console.error('Error deleting address:', error);
      throw error;
    }
  },

  // Set default address
  setDefaultAddress: async (id) => {
    try {
      const response = await api.put(`/addresses/${id}/default`);
      return response.data;
    } catch (error) {
      console.error('Error setting default address:', error);
      throw error;
    }
  },
};
