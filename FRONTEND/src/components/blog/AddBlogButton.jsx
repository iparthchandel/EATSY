import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import BlogForm from './BlogForm';
import { AuthContext } from '../../context/AuthContext';
import { getToken } from '../../lib/auth';

const AddBlogButton = ({ onBlogCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const { currentUser } = useContext(AuthContext);

  const handleButtonClick = () => {
    const token = getToken();
    if (!token) {
      toast.error('Please login to create a blog post');
      return;
    }
    setIsOpen(true);
  };

  const handleSuccess = (newBlog) => {
    console.log('Blog created successfully:', newBlog);
    
    // Immediately update the cache with the new blog post
    queryClient.setQueryData(['blogs'], (oldData) => {
      if (Array.isArray(oldData)) {
        return [newBlog, ...oldData];
      }
      return [newBlog];
    });
    
    // Also invalidate the query to trigger a refetch
    queryClient.invalidateQueries(['blogs']);
    
    // Close modal
    setIsOpen(false);
    
    // Call parent callback if provided
    if (onBlogCreated) {
      onBlogCreated(newBlog);
    }
  };

  return (
    <>
      {/* Floating Add Button */}
      <motion.button
        className="bg-gradient-to-r from-orange-600 to-orange-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleButtonClick}
      >
        <Plus size={24} />
      </motion.button>
      
      {/* Modal for creating blog */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto">
          <motion.div 
            className="bg-gray-900 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-hidden border border-gray-700"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <div className="sticky top-0 bg-gray-900 z-10 flex justify-between items-center p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold text-white">Create New Blog Post</h2>
              <button 
                onClick={() => setIsOpen(false)} 
                className="p-2 hover:bg-gray-800 rounded-full transition-colors duration-200"
              >
                <X size={24} className="text-gray-300" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto max-h-[calc(95vh-120px)] bg-gray-900">
              <BlogForm 
                onSubmit={handleSuccess} 
                onCancel={() => setIsOpen(false)} 
              />
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
};

export default AddBlogButton;
