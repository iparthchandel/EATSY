const mongoose = require('mongoose');

const BlogPostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    image: {
      type: String,
      required: [true, 'Please add an image URL'],
    },
    excerpt: {
      type: String,
      required: [true, 'Please add an excerpt'],
      maxlength: [200, 'Excerpt cannot be more than 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Please add content'],
    },
    author: {
      type: String,
      required: [true, 'Please add an author'],
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    tags: {
      type: [String],
      default: ['general'],
    },
    comments: [
      {
        type: mongoose.Schema.ObjectId,
        ref: 'Comment',
      },
    ],
    likes: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    readTime: {
      type: String,
      default: '5 min read',
    },
    category: {
      type: String,
      default: 'general',
    },
  },
  {
    timestamps: true,
  }
);

// Create text index for search
BlogPostSchema.index({ title: 'text', content: 'text', excerpt: 'text', tags: 'text' });

module.exports = mongoose.model('BlogPost', BlogPostSchema);
