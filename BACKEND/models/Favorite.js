const mongoose = require('mongoose');

const FavoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please add a user'],
    },
    dish: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dish',
      required: [true, 'Please add a dish'],
    },
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Please add a restaurant'],
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index to prevent duplicate favorites
FavoriteSchema.index({ user: 1, dish: 1 }, { unique: true });

// Static method to add favorite
FavoriteSchema.statics.addFavorite = async function(userId, dishId, restaurantId) {
  try {
    const existingFavorite = await this.findOne({ user: userId, dish: dishId });
    if (existingFavorite) {
      throw new Error('Dish already in favorites');
    }
    
    const favorite = await this.create({
      user: userId,
      dish: dishId,
      restaurant: restaurantId
    });
    
    return await this.findById(favorite._id)
      .populate('dish', 'name price image category')
      .populate('restaurant', 'name');
  } catch (error) {
    throw error;
  }
};

// Static method to remove favorite
FavoriteSchema.statics.removeFavorite = async function(userId, dishId) {
  try {
    const result = await this.findOneAndDelete({ user: userId, dish: dishId });
    if (!result) {
      throw new Error('Favorite not found');
    }
    return result;
  } catch (error) {
    throw error;
  }
};

// Static method to get user favorites
FavoriteSchema.statics.getUserFavorites = async function(userId) {
  try {
    const favorites = await this.find({ user: userId })
      .populate('dish', 'name price image category description')
      .populate('restaurant', 'name location')
      .sort({ createdAt: -1 });
    
    return favorites;
  } catch (error) {
    throw error;
  }
};

// Static method to check if dish is favorited
FavoriteSchema.statics.isFavorited = async function(userId, dishId) {
  try {
    const favorite = await this.findOne({ user: userId, dish: dishId });
    return !!favorite;
  } catch (error) {
    throw error;
  }
};

module.exports = mongoose.model('Favorite', FavoriteSchema);
