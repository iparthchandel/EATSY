const express = require('express');
const {
  getRestaurants,
  getFeaturedRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
} = require('../controllers/restaurantController');
const { getDishesByRestaurant } = require('../controllers/dishController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getRestaurants)
  .post(protect, admin, createRestaurant);

router.get('/featured', getFeaturedRestaurants);

router.route('/:id')
  .get(getRestaurantById)
  .put(protect, admin, updateRestaurant)
  .delete(protect, admin, deleteRestaurant);

router.get('/:id/dishes', getDishesByRestaurant);

module.exports = router;
