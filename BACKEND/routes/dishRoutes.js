const express = require('express');
const {
  getDishes,
  getFeaturedDishes,
  getDishById,
  createDish,
  updateDish,
  deleteDish,
} = require('../controllers/dishController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
  .get(getDishes)
  .post(protect, admin, createDish);

router.get('/featured', getFeaturedDishes);

router.route('/:id')
  .get(getDishById)
  .put(protect, admin, updateDish)
  .delete(protect, admin, deleteDish);

module.exports = router;
