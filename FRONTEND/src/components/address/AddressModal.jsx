import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, MapPin, Home, Briefcase, Plus, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useAddress } from '../../context/AddressContext';
import AddressCard from './AddressCard';

const AddressModal = ({ isOpen, onClose, onAddressSelect, selectedAddressId }) => {
  const {
    addresses,
    addAddress,
    setDefaultAddress,
    loading: addressLoading
  } = useAddress();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const modalRef = useRef(null);
  const [formData, setFormData] = useState({
    type: 'home',
    label: '',
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });

  const addressTypes = [
    { value: 'home', label: 'Home', icon: <Home size={16} /> },
    { value: 'work', label: 'Work', icon: <Briefcase size={16} /> },
    { value: 'other', label: 'Other', icon: <MapPin size={16} /> },
  ];

  const resetForm = () => {
    setFormData({
      type: 'home',
      label: '',
      fullName: '',
      phoneNumber: '',
      addressLine1: '',
      addressLine2: '',
      landmark: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false,
    });
  };

  const handleClose = () => {
    setShowAddForm(false);
    resetForm();
    onClose();
  };

  // Focus management
  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addAddress(formData);
      toast.success('Address added successfully!');
      setShowAddForm(false);
      resetForm();
    } catch (error) {
      console.error('Error adding address:', error);
      toast.error(error.response?.data?.message || 'Failed to add address');
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSelect = (address) => {
    console.log('Address selected in modal:', address); // Debug log
    onAddressSelect(address);
    toast.success(`Selected: ${address.label}`);
    onClose();
  };

  const handleSetDefault = async (addressId) => {
    try {
      await setDefaultAddress(addressId);
      toast.success('Default address updated');
    } catch (error) {
      console.error('Error setting default address:', error);
      toast.error('Failed to update default address');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        onClick={handleClose}
      />

      {/* Modal */}
      <motion.div
        ref={modalRef}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-card rounded-2xl text-left shadow-xl w-full max-w-4xl min-h-[90vh] max-h-[98vh] z-50 relative flex flex-col"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
          {/* Header */}
          <div className="bg-card px-6 py-4 border-b border-border flex-shrink-0">
            <div className="flex items-center justify-between">
              <h3 id="modal-title" className="text-lg font-semibold text-foreground">
                {showAddForm ? 'Add New Address' : 'Select Delivery Address'}
              </h3>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-muted rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-eatsy-primary"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            {!showAddForm ? (
              <div className="p-6">
                {/* Saved Addresses */}
                <div className="space-y-3 mb-4">
                  {addressLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-eatsy-primary"></div>
                    </div>
                  ) : addresses && addresses.length > 0 ? (
                    addresses.map((address) => (
                      <AddressCard
                        key={address._id}
                        address={address}
                        isSelected={selectedAddressId === address._id}
                        onClick={() => handleAddressSelect(address)}
                        onSetDefault={!address.isDefault ? handleSetDefault : null}
                      />
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <MapPin size={48} className="mx-auto mb-4 opacity-50" />
                      <p>No saved addresses found</p>
                    </div>
                  )}
                </div>

                {/* Add New Address Button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowAddForm(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-border hover:border-eatsy-primary rounded-xl transition-colors text-eatsy-primary focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:ring-offset-2"
                >
                  <Plus size={20} />
                  Add New Address
                </button>
              </div>
            ) : (
              /* Add Address Form */
              <form onSubmit={handleSubmit} className="p-6 h-full flex flex-col">
                {/* Form Fields Container */}
                <div className="flex-1 space-y-4">
                  {/* Address Type */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Address Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {addressTypes.map((type) => (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, type: type.value }))}
                          className={`p-3 border rounded-lg flex flex-col items-center gap-1 transition-colors ${
                            formData.type === type.value
                              ? 'border-eatsy-primary bg-eatsy-primary/5 text-eatsy-primary'
                              : 'border-border hover:border-eatsy-primary/50'
                          }`}
                        >
                          {type.icon}
                          <span className="text-xs">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* First Row: Label and Full Name */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Address Label</label>
                      <input
                        type="text"
                        name="label"
                        value={formData.label}
                        onChange={handleInputChange}
                        placeholder="e.g., Home, Office, Mom's Place"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Full Name</label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="Enter full name"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                        required
                      />
                    </div>
                  </div>

                  {/* Second Row: Phone Number and Address Line 1 */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Phone Number</label>
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        placeholder="Enter phone number"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Address Line 1</label>
                      <input
                        type="text"
                        name="addressLine1"
                        value={formData.addressLine1}
                        onChange={handleInputChange}
                        placeholder="House no, Street, Area"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                        required
                      />
                    </div>
                  </div>

                  {/* Third Row: Address Line 2 and Landmark */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Address Line 2 (Optional)</label>
                      <input
                        type="text"
                        name="addressLine2"
                        value={formData.addressLine2}
                        onChange={handleInputChange}
                        placeholder="Apartment, Suite, Unit, Building"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Landmark (Optional)</label>
                      <input
                        type="text"
                        name="landmark"
                        value={formData.landmark}
                        onChange={handleInputChange}
                        placeholder="Near landmark"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                      />
                    </div>
                  </div>

                  {/* Fourth Row: City, State, Pincode */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="City"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">State</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        placeholder="State"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Pincode</label>
                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleInputChange}
                        placeholder="Pincode"
                        className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-eatsy-primary bg-black text-white placeholder-gray-400"
                        required
                      />
                    </div>
                  </div>

                  {/* Set as Default */}
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="isDefault"
                      name="isDefault"
                      checked={formData.isDefault}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-eatsy-primary border-border rounded focus:ring-eatsy-primary"
                    />
                    <label htmlFor="isDefault" className="text-sm">
                      Set as default address
                    </label>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex gap-3 pt-6 mt-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowAddForm(false);
                    }}
                    className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-eatsy-primary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-eatsy-primary text-white rounded-lg hover:bg-eatsy-primary/90 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:ring-offset-2"
                  >
                    {loading ? 'Adding...' : 'Add Address'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
    </div>
  );
};

export default AddressModal;
