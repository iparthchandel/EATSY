const asyncHandler = require('express-async-handler');
const Favorite = require('../models/Favorite');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

// @desc    Add dish to favorites
// @route   POST /api/favorites
// @access  Private
exports.addFavorite = asyncHandler(async (req, res) => {
  try {
    const { dishId, restaurantId } = req.body;
    const userId = req.user.id;

    // Check if dish exists
    const dish = await Dish.findById(dishId);
    if (!dish) {
      return res.status(404).json({ message: 'Dish not found' });
    }

    // Check if restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Add to favorites
    const favorite = await Favorite.addFavorite(userId, dishId, restaurantId);

    res.status(201).json({
      message: 'Added to favorites',
      favorite
    });
  } catch (error) {
    if (error.message === 'Dish already in favorites') {
      return res.status(400).json({ message: error.message });
    }
    console.error('Add favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Remove dish from favorites
// @route   DELETE /api/favorites/:dishId
// @access  Private
exports.removeFavorite = asyncHandler(async (req, res) => {
  try {
    const { dishId } = req.params;
    const userId = req.user.id;

    await Favorite.removeFavorite(userId, dishId);

    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    if (error.message === 'Favorite not found') {
      return res.status(404).json({ message: error.message });
    }
    console.error('Remove favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get user favorites
// @route   GET /api/favorites
// @access  Private
exports.getUserFavorites = asyncHandler(async (req, res) => {
  try {
    const userId = req.user.id;
    const favorites = await Favorite.getUserFavorites(userId);

    res.json({
      favorites,
      count: favorites.length
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Check if dish is favorited
// @route   GET /api/favorites/check/:dishId
// @access  Private
exports.checkFavorite = asyncHandler(async (req, res) => {
  try {
    const { dishId } = req.params;
    const userId = req.user.id;

    const isFavorited = await Favorite.isFavorited(userId, dishId);

    res.json({ isFavorited });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Toggle favorite status
// @route   POST /api/favorites/toggle
// @access  Private
exports.toggleFavorite = asyncHandler(async (req, res) => {
  try {
    const { dishId, restaurantId } = req.body;
    const userId = req.user.id;

    const isFavorited = await Favorite.isFavorited(userId, dishId);

    if (isFavorited) {
      await Favorite.removeFavorite(userId, dishId);
      res.json({ 
        message: 'Removed from favorites', 
        isFavorited: false 
      });
    } else {
      const favorite = await Favorite.addFavorite(userId, dishId, restaurantId);
      res.json({ 
        message: 'Added to favorites', 
        isFavorited: true,
        favorite 
      });
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = {
  addFavorite: exports.addFavorite,
  removeFavorite: exports.removeFavorite,
  getUserFavorites: exports.getUserFavorites,
  checkFavorite: exports.checkFavorite,
  toggleFavorite: exports.toggleFavorite
};
