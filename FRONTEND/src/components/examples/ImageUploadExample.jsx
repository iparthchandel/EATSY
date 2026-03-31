import React, { useState } from 'react';
import ImageUploader from '../ui/ImageUploader';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

const ImageUploadExample = () => {
  const [singleImage, setSingleImage] = useState('');
  const [multipleImages, setMultipleImages] = useState([]);
  const [profileImage, setProfileImage] = useState('');

  const handleSingleImageUpload = (imageUrl) => {
    setSingleImage(imageUrl);
    console.log('Single image uploaded:', imageUrl);
  };

  const handleMultipleImageUpload = (imageUrls) => {
    setMultipleImages(prev => [...prev, ...imageUrls]);
    console.log('Multiple images uploaded:', imageUrls);
  };

  const handleProfileImageUpload = (imageUrl) => {
    setProfileImage(imageUrl);
    console.log('Profile image uploaded:', imageUrl);
  };

  const removeSingleImage = () => {
    setSingleImage('');
  };

  const removeMultipleImage = (index) => {
    setMultipleImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeProfileImage = () => {
    setProfileImage('');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold text-center">Firebase Image Upload Examples</h1>
      
      {/* Camera Icon Only - Perfect for profile pictures */}
      <Card>
        <CardHeader>
          <CardTitle>Camera Icon Upload (Profile Picture)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              {profileImage ? (
                <div className="relative">
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute -top-1 -right-1 h-6 w-6 rounded-full"
                    onClick={removeProfileImage}
                  >
                    ×
                  </Button>
                </div>
              ) : (
                <div className="w-20 h-20 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center">
                  <span className="text-gray-400 text-xs">No Image</span>
                </div>
              )}
            </div>
            
            <ImageUploader
              variant="camera-only"
              onImageUpload={handleProfileImageUpload}
              folder="profiles"
              className="flex-shrink-0"
            />
            
            <div>
              <p className="font-medium">Click the camera icon to upload profile picture</p>
              <p className="text-sm text-gray-500">Recommended: Square image, min 200x200px</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Single Image Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Single Image Upload</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUploader
            variant="default"
            onImageUpload={handleSingleImageUpload}
            folder="dishes"
            previewImages={singleImage ? [singleImage] : []}
            onRemoveImage={removeSingleImage}
          />
          {singleImage && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700">
                ✅ Image uploaded successfully!
              </p>
              <p className="text-xs text-gray-600 break-all">{singleImage}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Multiple Images Upload with Drag & Drop */}
      <Card>
        <CardHeader>
          <CardTitle>Multiple Images Upload (Drag & Drop)</CardTitle>
        </CardHeader>
        <CardContent>
          <ImageUploader
            variant="dropzone"
            multiple={true}
            maxFiles={5}
            onImageUpload={handleMultipleImageUpload}
            folder="gallery"
            previewImages={multipleImages}
            onRemoveImage={removeMultipleImage}
          />
          {multipleImages.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-700">
                ✅ {multipleImages.length} image(s) uploaded successfully!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage in Forms */}
      <Card>
        <CardHeader>
          <CardTitle>Usage in Forms</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Dish Name</label>
              <input
                type="text"
                className="w-full p-2 border rounded-md"
                placeholder="Enter dish name..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Dish Images</label>
              <ImageUploader
                variant="dropzone"
                multiple={true}
                maxFiles={3}
                onImageUpload={(urls) => console.log('Form images:', urls)}
                folder="dishes"
              />
            </div>
            
            <Button type="submit" className="w-full">
              Save Dish
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImageUploadExample;
