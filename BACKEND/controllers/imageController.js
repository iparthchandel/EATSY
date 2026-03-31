const Image = require('../models/Image');
const fs = require('fs').promises;
const path = require('path');

// Upload single image
const uploadSingleImage = async (req, res) => {
  try {
    console.log('=== Upload Single Image START ===');
    console.log('Request headers:', req.headers);
    console.log('Raw file from multer:', req.file);
    console.log('Processed file:', req.processedFile);
    console.log('Body:', req.body);
    console.log('User:', req.user);
    console.log('User ID:', req.user?.id);

    if (!req.processedFile) {
      console.log('ERROR: No processed file found');
      console.log('req.file exists?', !!req.file);
      console.log('req.files exists?', !!req.files);
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const { folder = 'general', relatedTo, relatedModel, alt, tags } = req.body;
    const userId = req.user.id;

    // Prepare image data
    const imageData = {
      originalName: req.processedFile.originalName,
      fileName: req.processedFile.fileName,
      filePath: req.processedFile.filePath,
      url: req.processedFile.url,
      size: req.processedFile.size,
      mimeType: req.processedFile.mimeType,
      folder: folder,
      uploadedBy: userId,
      alt: alt || '',
      tags: tags ? tags.split(',').map(tag => tag.trim()) : []
    };

    // Only add relatedTo and relatedModel if they are provided
    if (relatedTo && relatedModel) {
      imageData.relatedTo = relatedTo;
      imageData.relatedModel = relatedModel;
    }

    // Create image record in MongoDB
    const imageRecord = new Image(imageData);

    await imageRecord.save();

    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        id: imageRecord._id,
        url: req.processedFile.url,
        fullUrl: `${process.env.BACKEND_URL || 'http://localhost:5000'}${req.processedFile.url}`,
        fileName: req.processedFile.fileName,
        originalName: req.processedFile.originalName,
        size: req.processedFile.size,
        folder: folder
      }
    });

  } catch (error) {
    console.error('=== UPLOAD ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Error name:', error.name);
    console.error('Full error object:', error);
    
    // Clean up file if database save failed
    if (req.processedFile?.filePath) {
      try {
        await fs.unlink(req.processedFile.filePath);
        console.log('Cleaned up file:', req.processedFile.filePath);
      } catch (unlinkError) {
        console.error('Error cleaning up file:', unlinkError);
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error uploading image',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Upload multiple images
const uploadMultipleImages = async (req, res) => {
  try {
    if (!req.processedFiles || req.processedFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No image files provided'
      });
    }

    const { folder = 'general', relatedTo, relatedModel, alt, tags } = req.body;
    const userId = req.user.id;

    const imageRecords = [];
    const uploadedImages = [];

    for (const file of req.processedFiles) {
      const imageRecord = new Image({
        originalName: file.originalName,
        fileName: file.fileName,
        filePath: file.filePath,
        url: file.url,
        size: file.size,
        mimeType: file.mimeType,
        folder: folder,
        uploadedBy: userId,
        relatedTo: relatedTo || null,
        relatedModel: relatedModel || null,
        alt: alt || '',
        tags: tags ? tags.split(',').map(tag => tag.trim()) : []
      });

      await imageRecord.save();
      imageRecords.push(imageRecord);
      
      uploadedImages.push({
        id: imageRecord._id,
        url: file.url,
        fullUrl: `${process.env.BACKEND_URL || 'http://localhost:5000'}${file.url}`,
        fileName: file.fileName,
        originalName: file.originalName,
        size: file.size,
        folder: folder
      });
    }

    res.status(201).json({
      success: true,
      message: `${uploadedImages.length} images uploaded successfully`,
      data: uploadedImages
    });

  } catch (error) {
    console.error('Multiple upload error:', error);
    
    // Clean up files if database save failed
    if (req.processedFiles) {
      for (const file of req.processedFiles) {
        try {
          await fs.unlink(file.filePath);
        } catch (unlinkError) {
          console.error('Error cleaning up file:', unlinkError);
        }
      }
    }

    res.status(500).json({
      success: false,
      message: 'Error uploading images',
      error: error.message
    });
  }
};

// Get user's images
const getUserImages = async (req, res) => {
  try {
    const userId = req.user.id;
    const { folder, page = 1, limit = 20 } = req.query;

    const query = { uploadedBy: userId, isActive: true };
    if (folder) {
      query.folder = folder;
    }

    const images = await Image.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-filePath');

    const total = await Image.countDocuments(query);

    res.json({
      success: true,
      data: images.map(img => ({
        id: img._id,
        url: img.url,
        fullUrl: `${process.env.BACKEND_URL || 'http://localhost:5000'}${img.url}`,
        fileName: img.fileName,
        originalName: img.originalName,
        size: img.size,
        folder: img.folder,
        alt: img.alt,
        tags: img.tags,
        createdAt: img.createdAt
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get images error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching images',
      error: error.message
    });
  }
};

// Delete image
const deleteImage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const image = await Image.findOne({ _id: id, uploadedBy: userId });
    
    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    // Delete file from filesystem
    try {
      await fs.unlink(image.filePath);
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
    }

    // Remove from database
    await Image.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });

  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting image',
      error: error.message
    });
  }
};

// Get user's profile image (most recent profile image)
const getUserProfileImage = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the most recent profile image for the user
    const profileImage = await Image.findOne({ 
      uploadedBy: userId, 
      folder: 'profiles',
      isActive: true 
    })
    .sort({ createdAt: -1 })
    .select('-filePath');

    if (!profileImage) {
      return res.json({
        success: true,
        data: null,
        message: 'No profile image found'
      });
    }

    res.json({
      success: true,
      data: {
        id: profileImage._id,
        url: profileImage.url,
        fullUrl: `${process.env.BACKEND_URL || 'http://localhost:5000'}${profileImage.url}`,
        fileName: profileImage.fileName,
        originalName: profileImage.originalName,
        size: profileImage.size,
        alt: profileImage.alt,
        createdAt: profileImage.createdAt
      }
    });

  } catch (error) {
    console.error('Get profile image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile image',
      error: error.message
    });
  }
};

module.exports = {
  uploadSingleImage,
  uploadMultipleImages,
  getUserImages,
  getUserProfileImage,
  deleteImage
};
