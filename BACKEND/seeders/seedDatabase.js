const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Dish = require('../models/Dish');
const seedOrders = require('./seedOrders');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

// Sample data
const userData = [
  {
    name: 'Admin User',
    email: 'admin@gmail.com',
    password: 'adminji@123',
    role: 'admin'
  },
  {
    name: 'Regular User',
    email: 'user@example.com',
    password: 'password',
    role: 'user'
  }
];

const restaurantData = [
  {
    name: 'Pasta Paradise',
    cuisine: 'Italian',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=2500',
    priceLevel: '$$$',
    deliveryTime: '30-45 min',
    address: '123 Main St, Foodville',
    description: 'Authentic Italian pasta and pizza',
    rating: 4.7,
    featured: true,
  },
  {
    name: 'Sushi Master',
    cuisine: 'Japanese',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=2500',
    priceLevel: '$$$$',
    deliveryTime: '20-35 min',
    address: '456 Ocean Dr, Foodville',
    description: 'Fresh sushi and Japanese specialties',
    rating: 4.9,
    featured: true,
  },
  {
    name: 'Burger Blast',
    cuisine: 'American',
    image: 'https://images.unsplash.com/photo-1561758033-7e924f619b47?q=80&w=2500',
    priceLevel: '$$',
    deliveryTime: '15-30 min',
    address: '789 Grill Ave, Foodville',
    description: 'Juicy burgers and loaded fries',
    rating: 4.5,
    featured: false,
  }
];

// Seed database
const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Restaurant.deleteMany();
    await Dish.deleteMany();
    
    console.log('Data cleared');

    // Create users with hashed passwords
    const hashedUsers = await Promise.all(
      userData.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
        return user;
      })
    );
    
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`${createdUsers.length} users created`);

    // Create restaurants
    const createdRestaurants = await Restaurant.insertMany(restaurantData);
    console.log(`${createdRestaurants.length} restaurants created`);

    // Create dishes
    const dishData = [
      {
        name: 'Spaghetti Carbonara',
        image: 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?q=80&w=2500',
        price: 14.99,
        description: 'Classic carbonara with pancetta and egg',
        restaurant: createdRestaurants[0]._id,
        category: 'Main Course',
        featured: true,
      },
      {
        name: 'Margherita Pizza',
        image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=2500',
        price: 12.99,
        description: 'Traditional pizza with tomato, mozzarella, and basil',
        restaurant: createdRestaurants[0]._id,
        category: 'Main Course',
        featured: false,
      },
      {
        name: 'Salmon Nigiri',
        image: 'https://images.unsplash.com/photo-1584278466317-d9ef8b6366db?q=80&w=2500',
        price: 8.99,
        description: 'Fresh salmon over seasoned rice',
        restaurant: createdRestaurants[1]._id,
        category: 'Appetizer',
        featured: true,
      },
      {
        name: 'Double Cheeseburger',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=2500',
        price: 10.99,
        description: 'Juicy beef patties with cheese, lettuce, and special sauce',
        restaurant: createdRestaurants[2]._id,
        category: 'Main Course',
        featured: true,
      }
    ];

    const createdDishes = await Dish.insertMany(dishData);
    console.log(`${createdDishes.length} dishes created`);

    // Seed orders (after users, restaurants, and dishes are created)
    await seedOrders();

    console.log('Database seeded successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
