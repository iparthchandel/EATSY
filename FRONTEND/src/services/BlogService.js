import { api } from '../lib/api';

// Use the global API instance directly - no need to configure it again
// It's already set up properly for the entire application

export const BlogService = {
  // Get all blogs
  getAllBlogs: async () => {
    try {
      const response = await api.get('/blog');
      return response.data;
    } catch (error) {
      console.error('Error fetching blogs:', error);
      throw error;
    }
  },
  
  // Get blog by ID
  getBlogById: async (id) => {
    try {
      const response = await api.get(`/blog/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching blog with id ${id}:`, error);
      throw error;
    }
  },
  
  // Create a new blog
  createBlog: async (blogData) => {
    try {
      // Don't send client-generated ID to the server
      const { id, _id, ...dataWithoutId } = blogData;
      
      // Format data according to the BlogPost model structure in backend
      const formattedData = {
        title: dataWithoutId.title,
        content: dataWithoutId.content,
        excerpt: dataWithoutId.excerpt || dataWithoutId.content.substring(0, 100) + '...',
        image: dataWithoutId.image || 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&w=800&q=75',
        author: dataWithoutId.author || 'Anonymous',
        category: dataWithoutId.category || 'general',
        tags: Array.isArray(dataWithoutId.tags) 
          ? dataWithoutId.tags.filter(tag => tag.trim() !== '') 
          : (dataWithoutId.tags ? dataWithoutId.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '') : ['general']),
      };
      
      console.log('Sending blog data to API:', formattedData);
      
      // Ensure authentication headers are sent with the request
      const response = await api.post('/blog', formattedData);
      console.log('API response:', response.data);
      
      // Ensure the returned data has the expected structure for the frontend
      return {
        ...response.data,
        _id: response.data._id || response.data.id, // Ensure _id is available
        savedToDatabase: true
      };
    } catch (error) {
      console.error('Error creating blog:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        console.error('Authentication error - user may not be logged in');
        throw new Error('Please login to create a blog post');
      } else if (error.response?.status === 403) {
        console.error('Authorization error - user may not have sufficient privileges');
        throw new Error('You do not have permission to create blog posts');
      } else if (error.response?.status === 400) {
        console.error('Validation error - missing required fields');
        throw new Error(error.response?.data?.message || 'Please fill in all required fields');
      }
      
      // For other errors, throw the actual error message
      throw new Error(error.response?.data?.message || error.message || 'Failed to create blog post');
    }
  },
  
  // Update a blog
  updateBlog: async (id, blogData) => {
    try {
      const response = await api.put(`/blog/${id}`, blogData);
      return response.data;
    } catch (error) {
      console.error(`Error updating blog with id ${id}:`, error);
      throw error;
    }
  },
  
  // Delete a blog
  deleteBlog: async (id) => {
    try {
      const response = await api.delete(`/blog/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting blog with id ${id}:`, error);
      throw error;
    }
  },
  
  // Like a blog post
  likeBlogPost: async (id) => {
    try {
      const response = await api.post(`/blog/${id}/like`);
      return response.data;
    } catch (error) {
      console.error(`Error liking blog with id ${id}:`, error);
      throw error;
    }
  },
  
  // Add a comment
  addComment: async (id, commentData) => {
    try {
      const response = await api.post(`/blog/${id}/comments`, commentData);
      return response.data;
    } catch (error) {
      console.error(`Error adding comment to blog with id ${id}:`, error);
      throw error;
    }
  },
  
  // Like a comment
  likeComment: async (id) => {
    try {
      const response = await api.post(`/blog/comments/${id}/like`);
      return response.data;
    } catch (error) {
      console.error(`Error liking comment with id ${id}:`, error);
      throw error;
    }
  }
};

// Helper function to calculate read time
function calculateReadTime(content) {
  const wordsPerMinute = 200;
  const wordCount = content?.split(/\s+/)?.length || 0;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}
