import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ImageUploadService {
  /**
   * Upload an image file to backend
   * @param {File} file - The image file to upload
   * @param {string} folder - The folder path in storage (e.g., 'dishes', 'restaurants', 'profiles')
   * @param {Object} options - Additional options (relatedTo, relatedModel, alt, tags)
   * @returns {Promise<string>} - The URL of the uploaded image
   */
  async uploadImage(file, folder = 'general', options = {}) {
    try {
      // Validate file type
      if (!this.isValidImageFile(file)) {
        throw new Error('Please select a valid image file (JPEG, PNG, GIF, WebP)');
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('File size must be less than 5MB');
      }

      // Create FormData
      const formData = new FormData();
      formData.append('image', file);
      formData.append('folder', folder);
      
      // Add optional fields
      if (options.relatedTo) formData.append('relatedTo', options.relatedTo);
      if (options.relatedModel) formData.append('relatedModel', options.relatedModel);
      if (options.alt) formData.append('alt', options.alt);
      if (options.tags) formData.append('tags', options.tags);

      // Get auth token
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      // Upload to backend
      const response = await axios.post(`${API_BASE_URL}/images/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        return response.data.data.fullUrl;
      } else {
        throw new Error(response.data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      console.error('Response data:', error.response?.data);
      console.error('Response status:', error.response?.status);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  }

  /**
   * Upload multiple images
   * @param {FileList} files - The image files to upload
   * @param {string} folder - The folder path in storage
   * @param {Object} options - Additional options
   * @returns {Promise<string[]>} - Array of download URLs
   */
  async uploadMultipleImages(files, folder = 'general', options = {}) {
    try {
      // Validate files
      const validFiles = Array.from(files).filter(file => {
        if (!this.isValidImageFile(file)) {
          console.warn(`Skipping invalid file: ${file.name}`);
          return false;
        }
        if (file.size > 5 * 1024 * 1024) {
          console.warn(`Skipping large file: ${file.name}`);
          return false;
        }
        return true;
      });

      if (validFiles.length === 0) {
        throw new Error('No valid image files to upload');
      }

      // Create FormData
      const formData = new FormData();
      validFiles.forEach(file => {
        formData.append('images', file);
      });
      formData.append('folder', folder);
      
      // Add optional fields
      if (options.relatedTo) formData.append('relatedTo', options.relatedTo);
      if (options.relatedModel) formData.append('relatedModel', options.relatedModel);
      if (options.alt) formData.append('alt', options.alt);
      if (options.tags) formData.append('tags', options.tags);

      // Get auth token
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      // Upload to backend
      const response = await axios.post(`${API_BASE_URL}/images/upload-multiple`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        return response.data.data.map(img => img.fullUrl);
      } else {
        throw new Error(response.data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Error uploading multiple images:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  }

  /**
   * Get user's uploaded images
   * @param {Object} options - Query options (folder, page, limit)
   * @returns {Promise<Object>} - Images data with pagination
   */
  async getUserImages(options = {}) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const params = new URLSearchParams();
      if (options.folder) params.append('folder', options.folder);
      if (options.page) params.append('page', options.page);
      if (options.limit) params.append('limit', options.limit);

      const response = await axios.get(`${API_BASE_URL}/images/my-images?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success) {
        return response.data;
      } else {
        throw new Error(response.data.message || 'Failed to fetch images');
      }
    } catch (error) {
      console.error('Error fetching images:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  }

  /**
   * Get user's current profile image
   * @returns {Promise<string|null>} - The URL of the user's profile image or null
   */
  async getUserProfileImage() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.get(`${API_BASE_URL}/images/profile-image`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.success && response.data.data) {
        return response.data.data.fullUrl;
      } else {
        return null; // No profile image found
      }
    } catch (error) {
      console.error('Error fetching profile image:', error);
      return null; // Return null on error instead of throwing
    }
  }

  /**
   * Delete an image
   * @param {string} imageId - The ID of the image to delete
   */
  async deleteImage(imageId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await axios.delete(`${API_BASE_URL}/images/${imageId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.data.success) {
        throw new Error(response.data.message || 'Failed to delete image');
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw error;
    }
  }

  /**
   * Validate if the file is a valid image
   * @param {File} file - The file to validate
   * @returns {boolean} - True if valid image file
   */
  isValidImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    return validTypes.includes(file.type);
  }

  /**
   * Convert file size to human readable format
   * @param {number} bytes - File size in bytes
   * @returns {string} - Human readable file size
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export default new ImageUploadService();
