import React, { createContext, useState, useContext, useEffect } from 'react';
import { BlogService } from '../services/BlogService';

// Mock data for blogs when API fails
const mockBlogs = [
  {
    id: '1',
    title: 'Delicious Summer Recipes',
    summary: 'Refresh your menu with these seasonal favorites',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'recipes',
    imageUrl: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40',
    authorName: 'Jamie Oliver',
    createdAt: '2023-06-15T10:00:00Z'
  },
  {
    id: '2',
    title: 'Healthy Eating Guidelines',
    summary: 'Simple tips for a balanced diet',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'health',
    imageUrl: 'https://images.unsplash.com/photo-1607532941433-304659e8198a',
    authorName: 'Dr. Nutrition',
    createdAt: '2023-06-10T14:30:00Z'
  },
  {
    id: '3',
    title: 'Best Food Spots in Town',
    summary: 'Discover hidden culinary gems in your city',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'restaurants',
    imageUrl: 'https://images.unsplash.com/photo-1537047902294-62a40c20a6ae',
    authorName: 'Food Explorer',
    createdAt: '2023-06-05T09:15:00Z'
  }
];

// Create the context
const BlogContext = createContext();

export const BlogProvider = ({ children }) => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBlogs = async () => {
    console.log("BlogContext: Fetching blogs");
    setLoading(true);
    try {
      const fetchedBlogs = await BlogService.getAllBlogs();
      console.log("BlogContext: Blogs fetched", fetchedBlogs);
      
      if (fetchedBlogs && fetchedBlogs.length > 0) {
        setBlogs(fetchedBlogs);
        setError(null);
      } else {
        // No blogs returned, use fallback
        console.log("BlogContext: No blogs returned, using fallback");
        setBlogs(mockBlogs);
        setError("No blogs found in database. Using sample data.");
      }
    } catch (err) {
      console.error('BlogContext: Error fetching blogs:', err);
      setError('Failed to fetch blogs. Using sample data instead.');
      // Fall back to mock data on error
      setBlogs(mockBlogs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Add a new blog to the state
  const addBlog = async (blog) => {
    try {
      const newBlog = await BlogService.createBlog(blog);
      setBlogs(prevBlogs => [newBlog, ...prevBlogs]);
      return newBlog;
    } catch (error) {
      console.error('Error adding blog:', error);
      throw error;
    }
  };

  // Get blog by ID
  const getBlogById = async (id) => {
    try {
      return await BlogService.getBlogById(id);
    } catch (error) {
      console.error('Error fetching blog by ID:', error);
      // Fall back to local state
      return blogs.find(blog => blog._id === id);
    }
  };

  // Update blog in state
  const updateBlog = async (updatedBlog) => {
    try {
      const updated = await BlogService.updateBlog(updatedBlog._id || updatedBlog.id, updatedBlog);
      setBlogs(prevBlogs => 
        prevBlogs.map(blog => 
          (blog._id === updatedBlog._id || blog.id === updatedBlog.id) ? updated : blog
        )
      );
      return updated;
    } catch (error) {
      console.error('Error updating blog:', error);
      throw error;
    }
  };

  // Remove blog from state
  const removeBlog = async (blogId) => {
    try {
      await BlogService.deleteBlog(blogId);
      setBlogs(prevBlogs => prevBlogs.filter(blog => blog._id !== blogId && blog.id !== blogId));
    } catch (error) {
      console.error('Error deleting blog:', error);
      throw error;
    }
  };

  const value = {
    blogs,
    loading,
    error,
    fetchBlogs,
    addBlog,
    getBlogById,
    updateBlog,
    removeBlog
  };

  return (
    <BlogContext.Provider value={value}>
      {children}
    </BlogContext.Provider>
  );
};

export const useBlog = () => {
  return useContext(BlogContext);
};
