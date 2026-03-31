const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Order = require('../models/Order');
const User = require('../models/User');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

const seedOrders = async () => {
  try {
    console.log('Seeding orders...');
    
    // Clear existing orders
    await Order.deleteMany({});
    
    // Get some users, dishes, and restaurants
    const users = await User.find().limit(5);
    const dishes = await Dish.find().limit(10);
    const restaurants = await Restaurant.find().limit(3);
    
    if (users.length === 0 || dishes.length === 0 || restaurants.length === 0) {
      console.log('Please seed users, dishes, and restaurants first');
      process.exit(1);
    }

    // Delivery partners
    const deliveryPartners = [
      {
        id: "1",
        name: "Rajesh Kumar",
        rating: 4.8,
        phone: "+91 98765 43210",
        vehicle: "bike",
        image: "https://i.pravatar.cc/150?img=10"
      },
      {
        id: "2",
        name: "Priya Sharma",
        rating: 4.9,
        phone: "+91 87654 32109",
        vehicle: "car",
        image: "https://i.pravatar.cc/150?img=25"
      },
      {
        id: "3",
        name: "Mohammad Ali",
        rating: 4.7,
        phone: "+91 76543 21098",
        vehicle: "bike",
        image: "https://i.pravatar.cc/150?img=30"
      }
    ];

    const orderStatuses = ['confirmed', 'preparing', 'out_for_delivery', 'delivered'];
    
    const sampleOrders = [];
    
    // Create 15 sample orders
    for (let i = 0; i < 15; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      const restaurant = restaurants[Math.floor(Math.random() * restaurants.length)];
      const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
      
      // Select 1-4 random dishes for each order
      const orderItemCount = Math.floor(Math.random() * 4) + 1;
      const selectedDishes = [];
      
      for (let j = 0; j < orderItemCount; j++) {
        const dish = dishes[Math.floor(Math.random() * dishes.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;
        
        selectedDishes.push({
          dish: dish._id,
          name: dish.name,
          price: dish.price,
          quantity: quantity,
          image: dish.image
        });
      }
      
      const subtotal = selectedDishes.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const taxPrice = Math.round(subtotal * 0.05 * 100) / 100;
      const shippingPrice = subtotal > 500 ? 0 : 40;
      const totalPrice = subtotal + taxPrice + shippingPrice;
      
      // Create estimated delivery time
      const estimatedDeliveryTime = new Date();
      estimatedDeliveryTime.setMinutes(estimatedDeliveryTime.getMinutes() + Math.floor(Math.random() * 30) + 20);
      
      const order = {
        user: user._id,
        orderItems: selectedDishes,
        shippingAddress: {
          address: `${Math.floor(Math.random() * 999) + 1}, Main Street, Block ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
          city: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Pune'][Math.floor(Math.random() * 5)],
          postalCode: `${Math.floor(Math.random() * 900000) + 100000}`,
          country: 'India'
        },
        paymentMethod: 'Razorpay',
        paymentResult: {
          id: `pay_${Math.random().toString(36).substring(2, 15)}`,
          status: 'paid',
          update_time: new Date().toISOString(),
          email_address: user.email
        },
        taxPrice: taxPrice,
        shippingPrice: shippingPrice,
        totalPrice: totalPrice,
        isPaid: true,
        paidAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 7)), // Random date within last week
        orderStatus: status,
        estimatedDeliveryTime: estimatedDeliveryTime,
        restaurant: restaurant._id,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 7)) // Random date within last week
      };
      
      // Add delivery partner for orders that are out for delivery or delivered
      if (status === 'out_for_delivery' || status === 'delivered') {
        order.deliveryPartner = deliveryPartners[Math.floor(Math.random() * deliveryPartners.length)];
      }
      
      // Set delivery date for delivered orders
      if (status === 'delivered') {
        order.deliveredAt = new Date(order.createdAt.getTime() + Math.floor(Math.random() * 3600000) + 1800000); // 30 minutes to 1.5 hours after order
      }
      
      sampleOrders.push(order);
    }
    
    await Order.insertMany(sampleOrders);
    console.log(`✅ Successfully seeded ${sampleOrders.length} orders`);
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding orders:', error);
    process.exit(1);
  }
};

seedOrders();
