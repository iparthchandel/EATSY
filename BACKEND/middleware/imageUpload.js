const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

// Create uploads directory if it doesn't exist
const createUploadDir = async () => {
  const uploadDir = path.join(process.cwd(), 'uploads');
  console.log('Upload directory path:', uploadDir);
  try {
    await fs.access(uploadDir);
    console.log('Upload directory exists');
  } catch (error) {
    console.log('Creating upload directory...');
    await fs.mkdir(uploadDir, { recursive: true });
    console.log('Upload directory created');
  }
};

// Initialize upload directory
createUploadDir();

// Configure multer for memory storage (we'll process images before saving)
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  // Check if file is an image
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Image processing middleware
const processImage = async (req, res, next) => {
  console.log('=== Process Image Middleware ===');
  console.log('Files:', req.file, req.files);
  
  if (!req.file && !req.files) {
    console.log('No files to process, continuing...');
    return next();
  }

  try {
    const files = req.files || [req.file];
    const processedFiles = [];

    for (const file of files) {
      if (!file) continue;

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const fileName = `${timestamp}_${randomString}.webp`;
      const filePath = path.join(process.cwd(), 'uploads', fileName);
      
      console.log('Processing file:', file.originalname);
      console.log('Output path:', filePath);

      // Process image with sharp
      await sharp(file.buffer)
        .resize(800, 800, { 
          fit: 'inside', 
          withoutEnlargement: true 
        })
        .webp({ quality: 80 })
        .toFile(filePath);

      // Store file info
      processedFiles.push({
        originalName: file.originalname,
        fileName: fileName,
        filePath: filePath,
        size: file.size,
        mimeType: 'image/webp',
        url: `/uploads/${fileName}`
      });
    }

    // Attach processed files to request
    if (req.files) {
      req.processedFiles = processedFiles;
    } else {
      req.processedFile = processedFiles[0];
    }

    next();
  } catch (error) {
    console.error('Image processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing image',
      error: error.message
    });
  }
};

module.exports = {
  upload,
  processImage,
  single: (fieldName) => [upload.single(fieldName), processImage],
  multiple: (fieldName, maxCount = 5) => [upload.array(fieldName, maxCount), processImage],
};
