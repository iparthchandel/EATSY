const asyncHandler = require('express-async-handler');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

// @desc    Get all dishes
// @route   GET /api/dishes
// @access  Public
const getDishes = asyncHandler(async (req, res) => {
  // Check if filtering by restaurant
  const filter = {};
  if (req.query.restaurant) {
    filter.restaurant = req.query.restaurant;
  }

  // Populate the full restaurant object instead of just the name
  const dishes = await Dish.find(filter)
    .populate('restaurant')
    .sort({ createdAt: -1 });
    
  res.json(dishes);
});

// @desc    Get featured dishes
// @route   GET /api/dishes/featured
// @access  Public
const getFeaturedDishes = asyncHandler(async (req, res) => {
  const dishes = await Dish.find({ featured: true }).populate('restaurant', 'name');
  res.json(dishes);
});

// @desc    Get dishes by restaurant
// @route   GET /api/restaurants/:id/dishes
// @access  Public
const getDishesByRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }
  
  const dishes = await Dish.find({ restaurant: req.params.id });
  res.json(dishes);
});

// @desc    Get single dish
// @route   GET /api/dishes/:id
// @access  Public
const getDishById = asyncHandler(async (req, res) => {
  const dish = await Dish.findById(req.params.id).populate('restaurant', 'name');

  if (dish) {
    res.json(dish);
  } else {
    res.status(404);
    throw new Error('Dish not found');
  }
});

// @desc    Create new dish
// @route   POST /api/dishes
// @access  Private/Admin
const createDish = asyncHandler(async (req, res) => {
  console.log('Create dish request body:', req.body);
  
  const { 
    name,
    image,
    price,
    description,
    restaurant,  // Allow using either restaurant or restaurantId
    restaurantId,
    category,
    featured 
  } = req.body;

  // Determine which restaurant ID to use
  const restaurantRef = restaurantId || restaurant;
  
  if (!restaurantRef) {
    res.status(400);
    throw new Error('Restaurant ID is required');
  }

  // Check if restaurant exists
  const restaurantExists = await Restaurant.findById(restaurantRef);
  
  if (!restaurantExists) {
    res.status(404);
    throw new Error(`Restaurant not found with ID: ${restaurantRef}`);
  }

  const dish = new Dish({
    name,
    image,
    price,
    description,
    restaurant: restaurantRef,  // Set both fields
    restaurantId: restaurantRef,
    category,
    featured: featured || false,
  });

  const createdDish = await dish.save();
  // Populate restaurant before sending response
  const populatedDish = await Dish.findById(createdDish._id).populate('restaurant');
  
  res.status(201).json(populatedDish);
});

// @desc    Update a dish
// @route   PUT /api/dishes/:id
// @access  Private/Admin
const updateDish = asyncHandler(async (req, res) => {
  console.log('Update dish request body:', req.body);
  
  const {
    name,
    image,
    price,
    description,
    restaurant,  // Allow using either restaurant or restaurantId
    restaurantId,
    category,
    featured,
  } = req.body;

  const dish = await Dish.findById(req.params.id);

  if (dish) {
    dish.name = name || dish.name;
    dish.image = image || dish.image;
    dish.price = price !== undefined ? price : dish.price;
    dish.description = description || dish.description;
    
    // Determine which restaurant ID to use
    const restaurantRef = restaurantId || restaurant;
    
    if (restaurantRef) {
      // Check if restaurant exists
      const restaurantExists = await Restaurant.findById(restaurantRef);
      
      if (!restaurantExists) {
        res.status(404);
        throw new Error(`Restaurant not found with ID: ${restaurantRef}`);
      }
      
      dish.restaurant = restaurantRef;
      dish.restaurantId = restaurantRef;
    }
    
    dish.category = category || dish.category;
    dish.featured = featured !== undefined ? featured : dish.featured;

    const updatedDish = await dish.save();
    // Populate restaurant before sending response
    const populatedDish = await Dish.findById(updatedDish._id).populate('restaurant');
    
    res.json(populatedDish);
  } else {
    res.status(404);
    throw new Error('Dish not found');
  }
});

// @desc    Delete a dish
// @route   DELETE /api/dishes/:id
// @access  Private/Admin
const deleteDish = asyncHandler(async (req, res) => {
  const dish = await Dish.findById(req.params.id);

  if (dish) {
    // Replace the deprecated .remove() with deleteOne()
    await Dish.deleteOne({ _id: req.params.id });
    res.json({ message: 'Dish removed successfully' });
  } else {
    res.status(404);
    throw new Error('Dish not found');
  }
});

module.exports = {
  getDishes,
  getFeaturedDishes,
  getDishesByRestaurant,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
};
