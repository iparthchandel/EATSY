const mongoose = require('mongoose');
const User = require('../models/User');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load env vars
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Create Admin User
const createAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@gmail.com' });
    
    if (adminExists) {
      console.log('Admin user already exists');
    } else {
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('adminji@123', salt);
      
      // Create user
      const admin = await User.create({
        name: 'Administrator',
        email: 'admin@gmail.com',
        password: hashedPassword,
        role: 'admin'
      });
      
      console.log('Admin user created successfully:', admin.email);
    }
    
    // Disconnect from database
    mongoose.disconnect();
  } catch (err) {
    console.error('Error creating admin user:', err);
    process.exit(1);
  }
};

createAdminUser();
