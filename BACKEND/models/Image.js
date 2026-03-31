const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: true
  },
  fileName: {
    type: String,
    required: true,
    unique: true
  },
  filePath: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  folder: {
    type: String,
    default: 'general',
    enum: ['profiles', 'dishes', 'restaurants', 'general', 'gallery']
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  relatedTo: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'relatedModel'
  },
  relatedModel: {
    type: String,
    enum: ['User', 'Dish', 'Restaurant']
  },
  alt: {
    type: String,
    default: ''
  },
  tags: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
imageSchema.index({ uploadedBy: 1, folder: 1 });
imageSchema.index({ relatedTo: 1, relatedModel: 1 });
imageSchema.index({ fileName: 1 });

// Virtual for full URL (if needed for frontend)
imageSchema.virtual('fullUrl').get(function() {
  return `${process.env.BACKEND_URL || 'http://localhost:5000'}${this.url}`;
});

// Ensure virtual fields are serialized
imageSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Image', imageSchema);
