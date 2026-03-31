const express = require('express');
const router = express.Router();
const {
  addFavorite,
  removeFavorite,
  getUserFavorites,
  checkFavorite,
  toggleFavorite
} = require('../controllers/favoriteController');
const { protect } = require('../middleware/authMiddleware');

// Apply authentication middleware to all routes
router.use(protect);

// @route   GET /api/favorites
// @desc    Get user favorites
// @access  Private
router.get('/', getUserFavorites);

// @route   POST /api/favorites
// @desc    Add dish to favorites
// @access  Private
router.post('/', addFavorite);

// @route   POST /api/favorites/toggle
// @desc    Toggle favorite status
// @access  Private
router.post('/toggle', toggleFavorite);

// @route   GET /api/favorites/check/:dishId
// @desc    Check if dish is favorited
// @access  Private
router.get('/check/:dishId', checkFavorite);

// @route   DELETE /api/favorites/:dishId
// @desc    Remove dish from favorites
// @access  Private
router.delete('/:dishId', removeFavorite);

module.exports = router;
