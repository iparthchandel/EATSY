const mongoose = require('mongoose');

const BlogLikeSchema = new mongoose.Schema(
  {
    blogPost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BlogPost',
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate likes
BlogLikeSchema.index({ blogPost: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('BlogLike', BlogLikeSchema);
