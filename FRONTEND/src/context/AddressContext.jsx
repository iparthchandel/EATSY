import React, { createContext, useState, useContext, useEffect, useCallback, useRef } from 'react';
import { AddressService } from '../services/AddressService';
import { useAuth } from './AuthContext';

const AddressContext = createContext();

export const AddressProvider = ({ children }) => {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();
  const addressesFetched = useRef(false);

  // Fetch addresses when user logs in
  useEffect(() => {
    if (currentUser) {
      addressesFetched.current = false; // Reset the flag for new user
      fetchAddresses();
    } else {
      setAddresses([]);
      setSelectedAddress(null);
      addressesFetched.current = false;
    }
  }, [currentUser]);

  const fetchAddresses = useCallback(async () => {
    if (!currentUser) return;
    if (addressesFetched.current) return; // Prevent multiple fetches
    
    setLoading(true);
    setError(null);
    try {
      console.log('AddressContext: Starting to fetch addresses...');
      const fetchedAddresses = await AddressService.getAddresses();
      console.log('AddressContext: Raw fetched addresses:', fetchedAddresses);
      console.log('AddressContext: Addresses type:', typeof fetchedAddresses);
      console.log('AddressContext: Is array:', Array.isArray(fetchedAddresses));
      
      if (Array.isArray(fetchedAddresses)) {
        setAddresses(fetchedAddresses);
        console.log('Fetched addresses:', fetchedAddresses);
        addressesFetched.current = true;
      } else {
        console.warn('AddressContext: Fetched addresses is not an array:', fetchedAddresses);
        setAddresses([]);
      }
      
      // Set default address if exists and no address is currently selected
      const defaultAddress = (fetchedAddresses || []).find(addr => addr.isDefault);
      if (defaultAddress && !selectedAddress) {
        setSelectedAddress(defaultAddress);
      } else if ((fetchedAddresses || []).length > 0 && !selectedAddress) {
        // If no default address but addresses exist, select the first one
        setSelectedAddress(fetchedAddresses[0]);
      }
    } catch (error) {
      console.error('Error fetching addresses:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const addAddress = async (addressData) => {
    try {
      const newAddress = await AddressService.createAddress(addressData);
      setAddresses(prev => [newAddress, ...prev]);
      
      // Set as selected if it's the first address or if set as default
      if (addresses.length === 0 || newAddress.isDefault) {
        setSelectedAddress(newAddress);
      }
      
      return newAddress;
    } catch (error) {
      console.error('Error adding address:', error);
      
      // Create a mock address locally if API fails
      const mockAddress = {
        _id: `mock-${Date.now()}`,
        ...addressData,
        user: currentUser?._id
      };
      
      setAddresses(prev => [mockAddress, ...prev]);
      
      // Set as selected if it's the first address or if set as default
      if (addresses.length === 0 || mockAddress.isDefault) {
        setSelectedAddress(mockAddress);
      }
      
      return mockAddress;
    }
  };

  const updateAddress = async (id, addressData) => {
    try {
      const updatedAddress = await AddressService.updateAddress(id, addressData);
      setAddresses(prev => 
        prev.map(addr => addr._id === id ? updatedAddress : addr)
      );
      
      // Update selected address if it's the one being updated
      if (selectedAddress?._id === id) {
        setSelectedAddress(updatedAddress);
      }
      
      return updatedAddress;
    } catch (error) {
      console.error('Error updating address:', error);
      throw error;
    }
  };

  const deleteAddress = async (id) => {
    try {
      await AddressService.deleteAddress(id);
      setAddresses(prev => prev.filter(addr => addr._id !== id));
      
      // Clear selected address if it's the one being deleted
      if (selectedAddress?._id === id) {
        setSelectedAddress(null);
      }
    } catch (error) {
      console.error('Error deleting address:', error);
      throw error;
    }
  };

  const setDefaultAddress = async (id) => {
    try {
      await AddressService.setDefaultAddress(id);
      
      // Update addresses to reflect new default
      setAddresses(prev => 
        prev.map(addr => ({
          ...addr,
          isDefault: addr._id === id
        }))
      );
      
      // Set as selected address
      const newDefaultAddress = addresses.find(addr => addr._id === id);
      if (newDefaultAddress) {
        setSelectedAddress({ ...newDefaultAddress, isDefault: true });
      }
    } catch (error) {
      console.error('Error setting default address:', error);
      throw error;
    }
  };

  const selectAddress = (address) => {
    setSelectedAddress(address);
  };

  const value = {
    addresses,
    selectedAddress,
    loading,
    error,
    fetchAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    selectAddress,
  };

  return (
    <AddressContext.Provider value={value}>
      {children}
    </AddressContext.Provider>
  );
};

export const useAddress = () => {
  const context = useContext(AddressContext);
  if (!context) {
    throw new Error('useAddress must be used within an AddressProvider');
  }
  return context;
};

export default AddressContext;
