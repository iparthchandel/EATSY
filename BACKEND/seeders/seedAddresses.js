const mongoose = require('mongoose');
const Address = require('../models/Address');
const User = require('../models/User');
const dotenv = require('dotenv');

dotenv.config();

// Connect to database
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const seedAddresses = async () => {
  try {
    await connectDB();
    
    // Find a user to associate addresses with (you can change this)
    const user = await User.findOne({ email: 'user@example.com' });
    
    if (!user) {
      console.log('User not found. Please ensure you have seeded users first.');
      process.exit(1);
    }

    // Clear existing addresses for this user
    await Address.deleteMany({ user: user._id });

    // Sample addresses
    const addresses = [
      {
        user: user._id,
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
        country: 'India',
        isDefault: true,
      },
      {
        user: user._id,
        type: 'work',
        label: 'Office',
        fullName: 'John Doe',
        phoneNumber: '+91 9876543210',
        addressLine1: '456 Business District',
        addressLine2: 'Floor 15, Tower A',
        landmark: 'Near Metro Station',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400070',
        country: 'India',
        isDefault: false,
      },
      {
        user: user._id,
        type: 'other',
        label: "Mom's House",
        fullName: 'John Doe',
        phoneNumber: '+91 9876543210',
        addressLine1: '789 Residential Colony',
        addressLine2: 'House No. 12',
        landmark: 'Near School',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
        country: 'India',
        isDefault: false,
      },
    ];

    // Insert addresses
    const createdAddresses = await Address.insertMany(addresses);
    console.log(`${createdAddresses.length} addresses created successfully`);
    
    console.log('Address seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding addresses:', error);
    process.exit(1);
  }
};

// Run seeder
seedAddresses();
