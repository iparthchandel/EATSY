const asyncHandler = require('express-async-handler');
const Restaurant = require('../models/Restaurant');

// @desc    Get all restaurants
// @route   GET /api/restaurants
// @access  Public
const getRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await Restaurant.find({});
  res.json(restaurants);
});

// @desc    Get featured restaurants
// @route   GET /api/restaurants/featured
// @access  Public
const getFeaturedRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await Restaurant.find({ featured: true });
  res.json(restaurants);
});

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurantById = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (restaurant) {
    res.json(restaurant);
  } else {
    res.status(404);
    throw new Error('Restaurant not found');
  }
});

// @desc    Create new restaurant
// @route   POST /api/restaurants
// @access  Private/Admin
const createRestaurant = asyncHandler(async (req, res) => {
  const restaurant = new Restaurant({
    name: req.body.name,
    cuisine: req.body.cuisine,
    image: req.body.image,
    priceLevel: req.body.priceLevel,
    deliveryTime: req.body.deliveryTime,
    address: req.body.address,
    description: req.body.description,
    rating: req.body.rating,
    featured: req.body.featured,
  });

  const createdRestaurant = await restaurant.save();
  res.status(201).json(createdRestaurant);
});

// @desc    Update a restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Admin
const updateRestaurant = asyncHandler(async (req, res) => {
  const {
    name,
    cuisine,
    image,
    priceLevel,
    deliveryTime,
    address,
    description,
    rating,
    featured,
  } = req.body;

  const restaurant = await Restaurant.findById(req.params.id);

  if (restaurant) {
    restaurant.name = name || restaurant.name;
    restaurant.cuisine = cuisine || restaurant.cuisine;
    restaurant.image = image || restaurant.image;
    restaurant.priceLevel = priceLevel || restaurant.priceLevel;
    restaurant.deliveryTime = deliveryTime || restaurant.deliveryTime;
    restaurant.address = address || restaurant.address;
    restaurant.description = description || restaurant.description;
    restaurant.rating = rating || restaurant.rating;
    restaurant.featured = featured !== undefined ? featured : restaurant.featured;

    const updatedRestaurant = await restaurant.save();
    res.json(updatedRestaurant);
  } else {
    res.status(404);
    throw new Error('Restaurant not found');
  }
});

// @desc    Delete a restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (restaurant) {
    // Replace the deprecated .remove() with deleteOne()
    await Restaurant.deleteOne({ _id: req.params.id });
    
    // Also delete all dishes associated with this restaurant
    const Dish = require('../models/Dish');
    await Dish.deleteMany({ restaurant: req.params.id });
    
    res.json({ message: 'Restaurant and all associated dishes removed' });
  } else {
    res.status(404);
    throw new Error('Restaurant not found');
  }
});

module.exports = {
  getRestaurants,
  getFeaturedRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
};
