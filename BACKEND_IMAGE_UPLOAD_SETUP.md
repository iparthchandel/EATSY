# Backend Image Upload Setup Guide

## 🚀 Complete MongoDB + Express Image Upload System

This system stores images on your server and saves metadata in MongoDB. **Completely FREE!**

## ✅ Backend Setup (Already Completed)

### 1. Installed Packages
- `multer` - Handle file uploads
- `sharp` - Image processing and optimization

### 2. Created Files
- `middleware/imageUpload.js` - File upload middleware
- `models/Image.js` - MongoDB image metadata model
- `controllers/imageController.js` - Image upload logic
- `routes/imageRoutes.js` - API endpoints

### 3. Server Configuration
- Added image routes to `server.js`
- Added static file serving for `/uploads`

## 🎯 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/images/upload` | Upload single image |
| `POST` | `/api/images/upload-multiple` | Upload multiple images |
| `GET` | `/api/images/my-images` | Get user's images |
| `DELETE` | `/api/images/:id` | Delete image |

## 🔧 Frontend Integration

### Camera Icon Upload (Simple)

```jsx
import imageUploadService from '../services/imageUploadService';

function ProfilePicture() {
  const [profileImage, setProfileImage] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (file) => {
    setUploading(true);
    try {
      const imageUrl = await imageUploadService.uploadImage(file, 'profiles');
      setProfileImage(imageUrl);
      toast.success('Profile image updated!');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="relative">
      <img src={profileImage} alt="Profile" className="w-24 h-24 rounded-full" />
      <button 
        onClick={() => document.getElementById('profileInput').click()}
        disabled={uploading}
        className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full"
      >
        {uploading ? <Loader /> : <Camera />}
      </button>
      <input
        id="profileInput"
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handleImageUpload(e.target.files[0])}
      />
    </div>
  );
}
```

### Multiple Images Upload

```jsx
function DishImageUpload() {
  const [dishImages, setDishImages] = useState([]);

  const handleMultipleUpload = async (files) => {
    try {
      const imageUrls = await imageUploadService.uploadMultipleImages(files, 'dishes');
      setDishImages(prev => [...prev, ...imageUrls]);
      toast.success(`${imageUrls.length} images uploaded!`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => handleMultipleUpload(e.target.files)}
      />
      <div className="grid grid-cols-3 gap-2">
        {dishImages.map((url, index) => (
          <img key={index} src={url} alt="Dish" className="w-24 h-24 object-cover" />
        ))}
      </div>
    </div>
  );
}
```

## 🧪 Testing the System

### 1. Start Your Backend
```bash
cd BACKEND
npm start
```

### 2. Start Your Frontend
```bash
cd FRONTEND
npm run dev
```

### 3. Test Image Upload
1. Go to your profile page
2. Click the camera icon
3. Select an image
4. Image should upload and display immediately

## 📁 File Storage Structure

```
BACKEND/
├── uploads/
│   ├── 1693123456789_abc123.webp
│   ├── 1693123456790_def456.webp
│   └── ...
└── ...
```

## 🗄️ MongoDB Data Structure

```javascript
{
  _id: ObjectId("..."),
  originalName: "profile-pic.jpg",
  fileName: "1693123456789_abc123.webp",
  filePath: "/path/to/uploads/1693123456789_abc123.webp",
  url: "/uploads/1693123456789_abc123.webp",
  fullUrl: "http://localhost:5000/uploads/1693123456789_abc123.webp",
  size: 245760,
  mimeType: "image/webp",
  folder: "profiles",
  uploadedBy: ObjectId("user_id"),
  relatedTo: ObjectId("user_id"), // Optional
  relatedModel: "User", // Optional
  alt: "Profile picture",
  tags: ["profile", "avatar"],
  isActive: true,
  createdAt: "2023-08-27T10:30:56.789Z",
  updatedAt: "2023-08-27T10:30:56.789Z"
}
```

## ⚙️ Configuration Options

### Image Processing Settings
In `middleware/imageUpload.js`:

```javascript
// Resize images (current: max 800x800)
.resize(800, 800, { 
  fit: 'inside', 
  withoutEnlargement: true 
})

// WebP quality (current: 80%)
.webp({ quality: 80 })

// File size limit (current: 5MB)
limits: {
  fileSize: 5 * 1024 * 1024
}
```

### Folder Organization
Available folders:
- `profiles` - User profile pictures
- `dishes` - Dish images
- `restaurants` - Restaurant images
- `general` - General uploads
- `gallery` - Gallery images

## 🔒 Security Features

### ✅ Already Implemented
1. **Authentication Required** - All uploads require valid JWT token
2. **File Type Validation** - Only image files accepted
3. **File Size Limits** - Maximum 5MB per file
4. **Image Processing** - All images converted to WebP format
5. **Unique Filenames** - Prevents file conflicts
6. **User Isolation** - Users can only access their own images

### 🛡️ Additional Security (Optional)

Add rate limiting:
```javascript
// In imageRoutes.js
const rateLimit = require('express-rate-limit');

const uploadLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 uploads per window
  message: 'Too many uploads, try again later'
});

router.post('/upload', uploadLimit, imageUpload.single('image'), uploadSingleImage);
```

## 🚀 Production Deployment

### Environment Variables
Add to your production environment:
```bash
BACKEND_URL=https://your-backend-domain.com
NODE_ENV=production
```

### Nginx Configuration (for better performance)
```nginx
location /uploads/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    try_files $uri =404;
}
```

## 🔧 Troubleshooting

### Common Issues

1. **"Authentication required"**
   - Make sure user is logged in
   - Check if token is in localStorage

2. **"File too large"**
   - Reduce image size or increase limit in middleware

3. **"Only image files allowed"**
   - Ensure file has proper image MIME type

4. **Images not displaying**
   - Check if backend server is running
   - Verify `/uploads` static serving is working

### Debug Tips

```javascript
// Add to imageUploadService.js for debugging
console.log('Uploading to:', `${API_BASE_URL}/images/upload`);
console.log('File details:', file.name, file.size, file.type);
console.log('Auth token:', localStorage.getItem('token') ? 'Present' : 'Missing');
```

## 📊 Performance Benefits

### vs Firebase
- ✅ **FREE** - No storage costs
- ✅ **Faster** - No external API calls
- ✅ **Control** - Full control over processing
- ✅ **Optimization** - Automatic WebP conversion
- ✅ **Privacy** - Your server, your data

### Image Optimization
- All images converted to WebP (smaller file size)
- Automatic resize to max 800x800 (faster loading)
- Quality optimization (80% - good balance)

## 🎯 Next Steps

1. **Test the camera icon** in your Profile page
2. **Integrate with other forms** (dishes, restaurants)
3. **Add image gallery** for users
4. **Implement image cropping** if needed
5. **Add batch upload progress** indicators

## 💡 Usage Examples in Your App

### Profile Picture (Already Implemented)
- Click camera icon → Select image → Immediate upload & display

### Restaurant Images
```jsx
// In restaurant form
const handleRestaurantImage = async (file) => {
  const imageUrl = await imageUploadService.uploadImage(file, 'restaurants', {
    relatedTo: restaurantId,
    relatedModel: 'Restaurant'
  });
  setRestaurantData(prev => ({...prev, image: imageUrl}));
};
```

### Dish Gallery
```jsx
// In dish form
const handleDishImages = async (files) => {
  const imageUrls = await imageUploadService.uploadMultipleImages(files, 'dishes', {
    relatedTo: dishId,
    relatedModel: 'Dish'
  });
  setDishImages(prev => [...prev, ...imageUrls]);
};
```

---

## 🎉 Your Image Upload System is Ready!

The camera icon in your profile should now work perfectly! When you click it:
1. File manager opens
2. Select an image
3. Image uploads to your backend
4. Metadata saved in MongoDB
5. Image URL returned and displayed immediately

**Test it now by clicking the camera icon in your profile page!**
