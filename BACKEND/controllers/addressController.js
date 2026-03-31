const asyncHandler = require('express-async-handler');
const Address = require('../models/Address');

// @desc    Get all addresses for a user
// @route   GET /api/addresses
// @access  Private
const getAddresses = asyncHandler(async (req, res) => {
  try {
    console.log('Getting addresses for user:', req.user.id); // Debug log
    
    // Handle admin user case - return demo addresses
    if (req.user.id === 'admin-user') {
      const demoAddresses = [
        {
          _id: 'demo-1',
          user: 'admin-user',
          type: 'home',
          label: 'Home',
          fullName: 'Admin User',
          phoneNumber: '+91 9876543210',
          addressLine1: '123 Admin Street',
          addressLine2: 'Apartment 1A',
          landmark: 'Near Tech Park',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          isDefault: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          _id: 'demo-2',
          user: 'admin-user',
          type: 'work',
          label: 'Office',
          fullName: 'Admin User',
          phoneNumber: '+91 9876543210',
          addressLine1: '456 Business District',
          addressLine2: 'Floor 10',
          landmark: 'Near Metro Station',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400002',
          isDefault: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      return res.json(demoAddresses);
    }
    
    const addresses = await Address.find({ user: req.user.id }).sort({ isDefault: -1, createdAt: -1 });
    res.json(addresses);
  } catch (error) {
    console.error('Error fetching addresses:', error);
    res.status(500).json({ message: 'Failed to fetch addresses' });
  }
});

// @desc    Get single address
// @route   GET /api/addresses/:id
// @access  Private
const getAddressById = asyncHandler(async (req, res) => {
  const address = await Address.findById(req.params.id);

  if (address && address.user.toString() === req.user.id) {
    res.json(address);
  } else {
    res.status(404);
    throw new Error('Address not found');
  }
});

// @desc    Create new address
// @route   POST /api/addresses
// @access  Private
const createAddress = asyncHandler(async (req, res) => {
  const {
    type,
    label,
    fullName,
    phoneNumber,
    addressLine1,
    addressLine2,
    landmark,
    city,
    state,
    pincode,
    country,
    coordinates,
    isDefault,
  } = req.body;

  // Handle admin user case - return demo address
  if (req.user.id === 'admin-user') {
    const demoAddress = {
      _id: `demo-${Date.now()}`,
      user: 'admin-user',
      type: type || 'home',
      label: label || 'New Address',
      fullName: fullName || 'Admin User',
      phoneNumber: phoneNumber || '+91 9876543210',
      addressLine1: addressLine1 || 'Demo Address',
      addressLine2: addressLine2 || '',
      landmark: landmark || '',
      city: city || 'Mumbai',
      state: state || 'Maharashtra',
      pincode: pincode || '400001',
      country: country || 'India',
      coordinates: coordinates || {},
      isDefault: isDefault || false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    return res.status(201).json(demoAddress);
  }

  const address = new Address({
    user: req.user.id,
    type,
    label,
    fullName,
    phoneNumber,
    addressLine1,
    addressLine2,
    landmark,
    city,
    state,
    pincode,
    country,
    coordinates,
    isDefault,
  });

  const createdAddress = await address.save();
  res.status(201).json(createdAddress);
});

// @desc    Update address
// @route   PUT /api/addresses/:id
// @access  Private
const updateAddress = asyncHandler(async (req, res) => {
  const {
    type,
    label,
    fullName,
    phoneNumber,
    addressLine1,
    addressLine2,
    landmark,
    city,
    state,
    pincode,
    country,
    coordinates,
    isDefault,
  } = req.body;

  const address = await Address.findById(req.params.id);

  if (address && address.user.toString() === req.user.id) {
    address.type = type || address.type;
    address.label = label || address.label;
    address.fullName = fullName || address.fullName;
    address.phoneNumber = phoneNumber || address.phoneNumber;
    address.addressLine1 = addressLine1 || address.addressLine1;
    address.addressLine2 = addressLine2 || address.addressLine2;
    address.landmark = landmark || address.landmark;
    address.city = city || address.city;
    address.state = state || address.state;
    address.pincode = pincode || address.pincode;
    address.country = country || address.country;
    address.coordinates = coordinates || address.coordinates;
    address.isDefault = isDefault !== undefined ? isDefault : address.isDefault;

    const updatedAddress = await address.save();
    res.json(updatedAddress);
  } else {
    res.status(404);
    throw new Error('Address not found');
  }
});

// @desc    Delete address
// @route   DELETE /api/addresses/:id
// @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findById(req.params.id);

  if (address && address.user.toString() === req.user.id) {
    await Address.findByIdAndDelete(req.params.id);
    res.json({ message: 'Address removed' });
  } else {
    res.status(404);
    throw new Error('Address not found');
  }
});

// @desc    Set default address
// @route   PUT /api/addresses/:id/default
// @access  Private
const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await Address.findById(req.params.id);

  if (address && address.user.toString() === req.user.id) {
    // Remove default from all other addresses
    await Address.updateMany(
      { user: req.user.id },
      { isDefault: false }
    );

    // Set this address as default
    address.isDefault = true;
    await address.save();

    res.json({ message: 'Default address updated' });
  } else {
    res.status(404);
    throw new Error('Address not found');
  }
});

module.exports = {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};
