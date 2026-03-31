const mongoose = require('mongoose');

const RestaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a restaurant name'],
      trim: true,
    },
    cuisine: {
      type: String,
      required: [true, 'Please add cuisine type'],
    },
    image: {
      type: String,
      required: [true, 'Please add an image URL'],
    },
    priceLevel: {
      type: String,
      required: [true, 'Please add a price level'],
      enum: ['$', '$$', '$$$', '$$$$'],
      default: '$$',
    },
    deliveryTime: {
      type: String,
      required: [true, 'Please add delivery time'],
    },
    address: {
      type: String,
      required: [true, 'Please add an address'],
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.5,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

module.exports = mongoose.model('Restaurant', RestaurantSchema);
