import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Mail, 
  MapPin, 
  Settings, 
  Camera,
  Save,
  ShoppingBag,
  Heart,
  HelpCircle,
  LogOut,
  Lock,
  Plus,
  Trash2,
  Edit,
  MapPin as LocationIcon,
  Clock,
  Package,
  DollarSign
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { userAPI, ordersAPI, addressesAPI } from '../lib/api';
import imageUploadService from '../services/imageUploadService';

const Profile = () => {
  const { currentUser, setCurrentUser, logout } = useAuth();
  const { favorites, removeFavorite, loadFavorites } = useFavorites();
  const [activeSection, setActiveSection] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Data states
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  
  // Address editing states
  const [editingAddress, setEditingAddress] = useState(null);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [addressFormData, setAddressFormData] = useState({
    type: 'home',
    label: '',
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: '',
    pincode: ''
  });
  
  // Confirmation modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmTitle, setConfirmTitle] = useState('');
  const [confirmButtonText, setConfirmButtonText] = useState('Confirm');
  const [confirmButtonColor, setConfirmButtonColor] = useState('red');
  
  // Image upload states
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  
  // Form data
  const [formData, setFormData] = useState({
    name: currentUser?.name || 'Mark Jecno',
    email: currentUser?.email || 'mark-jecno@gmail.com',
    bio: currentUser?.bio || '',
    location: currentUser?.location || '',
    avatar: currentUser?.avatar || `https://ui-avatars.com/api/?name=${currentUser?.name || 'Mark Jecno'}&background=F97316&color=ffffff&size=200`
  });

  // Sidebar menu items
  const sidebarItems = [
    { id: 'profile', icon: User, label: 'Change Profile', active: true },
    { id: 'orders', icon: ShoppingBag, label: 'My Order' },
    { id: 'address', icon: MapPin, label: 'Saved Address' },
    { id: 'cards', icon: Heart, label: 'Saved Items' },
    { id: 'help', icon: HelpCircle, label: 'Help' },
    { id: 'settings', icon: Settings, label: 'Setting' },
    { id: 'logout', icon: LogOut, label: 'Log Out' }
  ];

  // Load data when section changes
  useEffect(() => {
    loadSectionData();
  }, [activeSection]);

  // Load user's profile image on mount
  useEffect(() => {
    loadUserProfileImage();
  }, []);

  const loadUserProfileImage = async () => {
    try {
      const profileImageUrl = await imageUploadService.getUserProfileImage();
      if (profileImageUrl) {
        setFormData(prev => ({
          ...prev,
          avatar: profileImageUrl
        }));
      }
    } catch (error) {
      console.error('Error loading profile image:', error);
      // Don't show error to user, just use default avatar
    }
  };

  const loadSectionData = async () => {
    if (activeSection === 'profile') return;
    
    setLoadingData(true);
    try {
      switch (activeSection) {
        case 'orders':
          console.log('Loading orders...');
          const ordersData = await ordersAPI.getUserOrders();
          console.log('Orders data:', ordersData);
          setOrders(ordersData.orders || []);
          break;
        case 'address':
          console.log('Loading addresses...');
          const addressesData = await addressesAPI.getUserAddresses();
          console.log('Addresses data:', addressesData);
          setAddresses(addressesData.addresses || []);
          break;
        case 'cards':
          console.log('Loading favorites...');
          loadFavorites();
          break;
        default:
          break;
      }
    } catch (error) {
      console.error(`Error loading ${activeSection} data:`, error);
      toast.error(`Failed to load ${activeSection} data`);
    } finally {
      setLoadingData(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Image upload functions
  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const imageUrl = await imageUploadService.uploadImage(file, 'profiles');
      
      // Update form data with new avatar URL
      setFormData(prev => ({
        ...prev,
        avatar: imageUrl
      }));

      // Optionally save to backend immediately or wait for user to click save
      toast.success('Profile image uploaded successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to upload image');
      console.error('Upload error:', error);
    } finally {
      setUploadingImage(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSidebarClick = (itemId) => {
    if (itemId === 'logout') {
      logout();
      return;
    }
    setActiveSection(itemId);
  };

  const handleSaveProfile = async () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }

    setLoading(true);
    try {
      const response = await userAPI.updateProfile(formData);
      
      setCurrentUser(prev => ({
        ...prev,
        ...response.user
      }));
      
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // Address management functions
  const handleEditAddress = (address) => {
    setEditingAddress(address._id);
    setAddressFormData({
      type: address.type,
      label: address.label,
      fullName: address.fullName,
      phoneNumber: address.phoneNumber,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || '',
      landmark: address.landmark || '',
      city: address.city,
      state: address.state,
      pincode: address.pincode
    });
    setShowAddAddressForm(true);
  };

  const handleDeleteAddress = (addressId, addressLabel) => {
    setConfirmTitle('Delete Address');
    setConfirmMessage(`Are you sure you want to delete "${addressLabel}"? This action cannot be undone.`);
    setConfirmButtonText('Delete');
    setConfirmButtonColor('red');
    setConfirmAction(() => async () => {
      try {
        await addressesAPI.deleteAddress(addressId);
        setAddresses(prev => prev.filter(addr => addr._id !== addressId));
        toast.success('Address deleted successfully');
        setShowConfirmModal(false);
      } catch (error) {
        console.error('Delete address error:', error);
        toast.error('Failed to delete address');
      }
    });
    setShowConfirmModal(true);
  };

  const handleAddressFormChange = (e) => {
    const { name, value } = e.target;
    setAddressFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    
    if (!addressFormData.label.trim() || !addressFormData.fullName.trim() || 
        !addressFormData.addressLine1.trim() || !addressFormData.city.trim() || 
        !addressFormData.state.trim() || !addressFormData.pincode.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      if (editingAddress) {
        // Update existing address
        const updatedAddress = await addressesAPI.updateAddress(editingAddress._id, addressFormData);
        console.log('Updated address response:', updatedAddress);
        setAddresses(prev => prev.map(addr => 
          addr._id === editingAddress._id ? (updatedAddress.address || updatedAddress) : addr
        ));
        toast.success('Address updated successfully');
      } else {
        // Add new address
        const newAddress = await addressesAPI.addAddress(addressFormData);
        console.log('New address response:', newAddress);
        setAddresses(prev => [...prev, newAddress.address || newAddress]);
        toast.success('Address added successfully');
      }
      
      // Reset form
      setShowAddAddressForm(false);
      setEditingAddress(null);
      setAddressFormData({
        type: 'home',
        label: '',
        fullName: '',
        phoneNumber: '',
        addressLine1: '',
        addressLine2: '',
        landmark: '',
        city: '',
        state: '',
        pincode: ''
      });
    } catch (error) {
      console.error('Save address error:', error);
      toast.error(error.message || 'Failed to save address');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAddressForm = () => {
    setShowAddAddressForm(false);
    setEditingAddress(null);
    setAddressFormData({
      type: 'home',
      label: '',
      fullName: '',
      phoneNumber: '',
      addressLine1: '',
      addressLine2: '',
      landmark: '',
      city: '',
      state: '',
      pincode: ''
    });
  };

  const renderProfileSection = () => (
    <div className="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" style={{ backgroundColor: '#111827' }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-eatsy-primary to-eatsy-primary/80 px-8 py-6">
        <h2 className="text-2xl font-bold text-white mb-1">Change Profile</h2>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-96">
          {/* Left Column - Profile Image */}
          <div className="lg:col-span-1 flex flex-col">
            <div className="flex flex-col items-center h-full justify-start">
              <div className="relative mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gradient-to-br from-eatsy-primary to-eatsy-primary/70">
                  <img 
                    src={formData.avatar} 
                    alt={formData.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${formData.name}&background=F97316&color=ffffff&size=200`;
                    }}
                  />
                </div>
                <button 
                  onClick={handleCameraClick}
                  disabled={uploadingImage}
                  className="absolute bottom-0 right-0 bg-eatsy-primary hover:bg-eatsy-primary/90 text-white p-2 rounded-full shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingImage ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <Camera size={16} />
                  )}
                </button>
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{formData.name}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{formData.email}</p>
            </div>
          </div>

          {/* Right Column - Form Fields */}
          <div className="lg:col-span-2 flex flex-col justify-between min-h-96">
            {/* Form Fields Container */}
            <div className="space-y-6 flex-1">
              {/* Name Field */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <User className="text-eatsy-primary" size={20} />
                    <label className="text-gray-700 dark:text-gray-300 font-medium">Name :</label>
                  </div>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-eatsy-primary hover:text-eatsy-primary/80 font-medium px-4 py-1 rounded-lg border border-eatsy-primary hover:bg-eatsy-primary/5 transition-colors"
                  >
                    {isEditing ? 'Cancel' : 'Edit'}
                  </button>
                </div>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter your name"
                  />
                ) : (
                  <p className="text-gray-600 dark:text-gray-400 px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg">{formData.name}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Mail className="text-eatsy-primary" size={20} />
                    <label className="text-gray-700 dark:text-gray-300 font-medium">Email :</label>
                  </div>
                  <button className="text-eatsy-primary hover:text-eatsy-primary/80 font-medium px-4 py-1 rounded-lg border border-eatsy-primary hover:bg-eatsy-primary/5 transition-colors">
                    Change
                  </button>
                </div>
                <p className="text-gray-600 dark:text-gray-400 px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg">{formData.email}</p>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="text-eatsy-primary" size={20} />
                    <label className="text-gray-700 dark:text-gray-300 font-medium">Password :</label>
                  </div>
                  <button className="text-eatsy-primary hover:text-eatsy-primary/80 font-medium px-4 py-1 rounded-lg border border-eatsy-primary hover:bg-eatsy-primary/5 transition-colors">
                    Change
                  </button>
                </div>
                <p className="text-gray-600 dark:text-gray-400 px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-lg">•••••</p>
              </div>

              {/* Spacer to push save button to bottom */}
              <div className="flex-1"></div>
            </div>

            {/* Save Button - Always at bottom */}
            {isEditing && (
              <div className="pt-6 mt-auto">
                <button
                  onClick={handleSaveProfile}
                  disabled={loading}
                  className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderOrdersSection = () => (
    <div className="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" style={{ backgroundColor: '#111827' }}>
      <div className="bg-gradient-to-r from-eatsy-primary to-eatsy-primary/80 px-8 py-6">
        <h2 className="text-2xl font-bold text-white mb-1">My Orders</h2>
      </div>
      <div className="p-8">
        {loadingData ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-eatsy-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">No orders found</p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">Your order history will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">Order #{order._id?.slice(-8)}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1 mt-1">
                      <Clock size={14} />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    order.orderStatus === 'delivered' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    order.orderStatus === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                    order.orderStatus === 'confirmed' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                    order.orderStatus === 'preparing' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                  }`}>
                    {order.orderStatus || 'Processing'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-gray-600 dark:text-gray-400">
                    {order.orderItems?.length || 0} items • ₹{order.totalPrice || 0}
                  </p>
                  <button className="text-eatsy-primary hover:text-eatsy-primary/80 font-medium">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderAddressesSection = () => (
    <div className="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" style={{ backgroundColor: '#111827' }}>
      <div className="bg-gradient-to-r from-eatsy-primary to-eatsy-primary/80 px-8 py-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white mb-1">Saved Addresses</h2>
          <button 
            onClick={() => setShowAddAddressForm(true)}
            className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Add New
          </button>
        </div>
      </div>
      <div className="p-8">
        {/* Add/Edit Address Form */}
        {showAddAddressForm && (
          <div className="mb-8 p-6 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              {editingAddress ? 'Edit Address' : 'Add New Address'}
            </h3>
            <form onSubmit={handleSaveAddress} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Address Type *
                  </label>
                  <select
                    name="type"
                    value={addressFormData.type}
                    onChange={handleAddressFormChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Label *
                  </label>
                  <input
                    type="text"
                    name="label"
                    value={addressFormData.label}
                    onChange={handleAddressFormChange}
                    placeholder="e.g., Home, Office"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={addressFormData.fullName}
                    onChange={handleAddressFormChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={addressFormData.phoneNumber}
                    onChange={handleAddressFormChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Address Line 1 *
                </label>
                <input
                  type="text"
                  name="addressLine1"
                  value={addressFormData.addressLine1}
                  onChange={handleAddressFormChange}
                  placeholder="House/Flat/Office No, Building Name"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Address Line 2
                </label>
                <input
                  type="text"
                  name="addressLine2"
                  value={addressFormData.addressLine2}
                  onChange={handleAddressFormChange}
                  placeholder="Area, Street Name"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Landmark
                  </label>
                  <input
                    type="text"
                    name="landmark"
                    value={addressFormData.landmark}
                    onChange={handleAddressFormChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={addressFormData.city}
                    onChange={handleAddressFormChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    value={addressFormData.pincode}
                    onChange={handleAddressFormChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  State *
                </label>
                <input
                  type="text"
                  name="state"
                  value={addressFormData.state}
                  onChange={handleAddressFormChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-eatsy-primary/20 focus:border-eatsy-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {loading ? 'Saving...' : (editingAddress ? 'Update Address' : 'Save Address')}
                </button>
                <button
                  type="button"
                  onClick={handleCancelAddressForm}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {loadingData ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-eatsy-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : addresses.length === 0 ? (
          <div className="text-center py-12">
            <LocationIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">No addresses saved</p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">Add your delivery addresses for faster checkout</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.filter(address => address && address._id).map((address) => (
              <div key={address._id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white">{address.label || 'Unnamed Address'}</h3>
                    <span className="text-xs bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full mt-1 inline-block">
                      {address.type || 'other'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleEditAddress(address)}
                      className="text-gray-400 hover:text-eatsy-primary transition-colors"
                      title="Edit address"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => handleDeleteAddress(address._id, address.label)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      title="Delete address"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {address.fullName || 'No name'}<br />
                  {address.addressLine1 || 'No address'}<br />
                  {address.addressLine2 && `${address.addressLine2}<br />`}
                  {address.landmark && `${address.landmark}<br />`}
                  {(address.city || address.state || address.pincode) && (
                    <>
                      {address.city || ''}{address.city && address.state ? ', ' : ''}{address.state || ''}{(address.city || address.state) && address.pincode ? ' - ' : ''}{address.pincode || ''}
                      <br />
                    </>
                  )}
                  {address.phoneNumber && <><br />📞 {address.phoneNumber}</>}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderFavoritesSection = () => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="bg-gradient-to-r from-eatsy-primary to-eatsy-primary/80 px-8 py-6">
        <h2 className="text-2xl font-bold text-white mb-1">Saved Items</h2>
      </div>
      <div className="p-8">
        {loadingData ? (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-eatsy-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">No favorite items</p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">Save dishes you love for easy access</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((favorite) => (
              <div key={favorite._id} className="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-w-16 aspect-h-9">
                  <img 
                    src={favorite.dish?.image || '/placeholder.svg'} 
                    alt={favorite.dish?.name}
                    className="w-full h-48 object-cover"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 dark:text-white mb-1">{favorite.dish?.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{favorite.restaurant?.name}</p>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-eatsy-primary">₹{favorite.dish?.price}</span>
                    <button 
                      onClick={() => removeFavorite(favorite.dish?._id)}
                      className="text-red-400 hover:text-red-600 transition-colors"
                    >
                      <Heart className="w-5 h-5 fill-current" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Confirmation Modal Component
  const ConfirmationModal = () => (
    <AnimatePresence>
      {showConfirmModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setShowConfirmModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {confirmTitle}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {confirmMessage}
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAction}
                  className={`px-4 py-2 ${
                    confirmButtonColor === 'red' 
                      ? 'bg-red-500 hover:bg-red-600' 
                      : 'bg-eatsy-primary hover:bg-eatsy-primary/90'
                  } text-white rounded-lg font-medium transition-colors`}
                >
                  {confirmButtonText}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="min-h-screen py-8" style={{ backgroundColor: '#17191d' }}>
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-80">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden sticky top-8">
              {/* Profile Header */}
              <div className="bg-gradient-to-br from-eatsy-primary to-orange-400 px-6 py-8 text-center">
                <div className="w-20 h-20 rounded-full mx-auto mb-4 overflow-hidden border-4 border-white shadow-lg">
                  <img 
                    src={formData.avatar} 
                    alt={formData.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${formData.name}&background=F97316&color=ffffff&size=200`;
                    }}
                  />
                </div>
                <h3 className="text-white font-bold text-lg mb-1">{formData.name}</h3>
                <p className="text-white/80 text-sm">{formData.email}</p>
              </div>

              {/* Navigation Menu */}
              <div className="p-4">
                <nav className="space-y-2">
                  {sidebarItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSidebarClick(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                          isActive 
                            ? 'bg-eatsy-primary/10 text-eatsy-primary border-l-4 border-eatsy-primary' 
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-800 dark:hover:text-gray-200'
                        }`}
                      >
                        <Icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {activeSection === 'profile' && renderProfileSection()}
                {activeSection === 'orders' && renderOrdersSection()}
                {activeSection === 'address' && renderAddressesSection()}
                {activeSection === 'cards' && renderFavoritesSection()}
                {activeSection === 'help' && (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Help & Support</h2>
                    <p className="text-gray-600 dark:text-gray-400">Get help with your account and orders.</p>
                  </div>
                )}
                {activeSection === 'settings' && (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Settings</h2>
                    <p className="text-gray-600 dark:text-gray-400">Manage your account settings and preferences.</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      
      {/* Confirmation Modal */}
      <ConfirmationModal />
    </div>
  );
};

export default Profile;
