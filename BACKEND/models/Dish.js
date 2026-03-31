const mongoose = require('mongoose');

const DishSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a dish name'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    price: {
      type: Number,
      required: [true, 'Please add a price'],
    },
    image: {
      type: String,
      required: [true, 'Please add an image URL'],
    },
    category: {
      type: String,
      enum: ['Main Course', 'Appetizer', 'Dessert', 'Beverage', 'Side'],
      default: 'Main Course',
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Please add a restaurant'],
    },
    // Add restaurantId as an alias field to make it easier to work with
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant'
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Make sure restaurantId is always synchronized with restaurant
DishSchema.pre('save', function(next) {
  // If restaurant is set and restaurantId is not, set restaurantId
  if (this.restaurant && !this.restaurantId) {
    this.restaurantId = this.restaurant;
  }
  // If restaurantId is set and restaurant is not, set restaurant
  else if (this.restaurantId && !this.restaurant) {
    this.restaurant = this.restaurantId;
  }
  next();
});

module.exports = mongoose.model('Dish', DishSchema);
