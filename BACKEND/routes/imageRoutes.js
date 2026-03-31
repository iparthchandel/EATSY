const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const imageUpload = require('../middleware/imageUpload');
const {
  uploadSingleImage,
  uploadMultipleImages,
  getUserImages,
  getUserProfileImage,
  deleteImage
} = require('../controllers/imageController');

// Add request logging for image routes
router.use((req, res, next) => {
  console.log('=== IMAGE ROUTE ===');
  console.log('Method:', req.method);
  console.log('Path:', req.path);
  console.log('Headers:', req.headers);
  console.log('==================');
  next();
});

// All routes require authentication
router.use(protect);

// Upload single image
router.post('/upload', 
  imageUpload.single('image'), 
  uploadSingleImage
);

// Upload multiple images
router.post('/upload-multiple', 
  imageUpload.multiple('images', 5), 
  uploadMultipleImages
);

// Get user's images
router.get('/my-images', getUserImages);

// Get user's profile image
router.get('/profile-image', getUserProfileImage);

// Delete image
router.delete('/:id', deleteImage);

module.exports = router;
