import React, { useState, useContext } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check, User, FileText, ImageIcon } from 'lucide-react';
import { BlogService } from '../../services/BlogService';
import { AuthContext } from '../../context/AuthContext';
import { getToken } from '../../lib/auth';

const BlogForm = ({ onSubmit, onCancel, initialData = {} }) => {
  const queryClient = useQueryClient();
  const { currentUser } = useContext(AuthContext);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: initialData.title || '',
    excerpt: initialData.excerpt || '',
    content: initialData.content || '',
    image: initialData.image || 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df',
    author: initialData.author || currentUser?.name || '',
    tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : (initialData.tags || ''),
    category: initialData.category || ''
  });

  const steps = [
    {
      id: 'basic',
      title: "Basic Information",
      icon: User,
      fields: ['title', 'author', 'category'],
      description: "Tell us about your blog post"
    },
    {
      id: 'content',
      title: "Write Your Content",
      icon: FileText,
      fields: ['excerpt', 'content'],
      description: "Share your story with the world"
    },
    {
      id: 'media',
      title: "Media & Tags",
      icon: ImageIcon,
      fields: ['image', 'tags'],
      description: "Add visuals and categorize your post"
    }
  ];

  const createBlogMutation = useMutation({
    mutationFn: async (data) => {
      const result = await BlogService.createBlog(data);
      if (!result.savedToDatabase) {
        throw new Error(result.error || 'Failed to save blog to database');
      }
      return result;
    },
    onSuccess: (data) => {
      console.log('Blog creation successful:', data);
      
      queryClient.setQueryData(['blogs'], (oldData) => {
        if (Array.isArray(oldData)) {
          return [data, ...oldData];
        }
        return [data];
      });

      queryClient.invalidateQueries(['blogs']);
      toast.success('Blog post created successfully!');
      
      if (onSubmit) onSubmit(data);
    },
    onError: (error) => {
      console.error('Error creating blog post:', error);
      toast.error('Failed to create blog post: ' + (error.message || 'Unknown error'));
      setIsSubmitting(false);
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateStep = (stepIndex) => {
    const step = steps[stepIndex];
    if (!step) return false;
    
    const requiredFields = step.fields.filter(field => {
      // Tags and image are optional
      return !['tags', 'image'].includes(field);
    });
    
    return requiredFields.every(field => {
      const value = formData[field];
      return value && value.trim() !== '';
    });
  };

  const handleNext = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (!validateStep(currentStep)) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleFinalSubmit = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // Prevent double submission
    if (isSubmitting || createBlogMutation.isPending) {
      return;
    }
    
    // Check authentication
    const token = getToken();
    if (!token) {
      toast.error('Please login to create a blog post');
      return;
    }
    
    // Validate final step
    if (!validateStep(currentStep)) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const formattedData = {
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        excerpt: formData.excerpt || formData.content.substring(0, 100) + '...',
        category: formData.category || 'general',
        id: `temp-${Date.now()}`
      };
      
      console.log('Submitting blog data:', formattedData);
      await createBlogMutation.mutateAsync(formattedData);
    } catch (error) {
      console.error('Form submission error:', error);
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    const currentStepData = steps[currentStep];
    
    switch (currentStepData.id) {
      case 'basic':
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-2 text-gray-300">
                Blog Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400 transition-all duration-200"
                placeholder="Enter an engaging title for your blog post"
                onKeyDown={(e) => e.key === 'Enter' && handleNext(e)}
              />
            </div>
            
            <div>
              <label htmlFor="author" className="block text-sm font-medium mb-2 text-gray-300">
                Author Name *
              </label>
              <input
                type="text"
                id="author"
                name="author"
                value={formData.author}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400 transition-all duration-200"
                placeholder="Your name"
                onKeyDown={(e) => e.key === 'Enter' && handleNext(e)}
              />
            </div>
            
            <div>
              <label htmlFor="category" className="block text-sm font-medium mb-2 text-gray-300">
                Category *
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-800 text-white transition-all duration-200"
              >
                <option value="" className="bg-gray-800 text-gray-400">Select a category</option>
                <option value="recipes" className="bg-gray-800 text-white">Recipes</option>
                <option value="health" className="bg-gray-800 text-white">Health & Nutrition</option>
                <option value="cooking" className="bg-gray-800 text-white">Cooking Tips</option>
                <option value="food-culture" className="bg-gray-800 text-white">Food Culture</option>
                <option value="restaurants" className="bg-gray-800 text-white">Restaurant Reviews</option>
              </select>
            </div>
          </div>
        );
      
      case 'content':
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="excerpt" className="block text-sm font-medium mb-2 text-gray-300">
                Brief Summary *
              </label>
              <input
                type="text"
                id="excerpt"
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400 transition-all duration-200"
                placeholder="Write a brief summary that captures the essence of your post"
                onKeyDown={(e) => e.key === 'Enter' && handleNext(e)}
              />
              <p className="text-xs text-gray-400 mt-1">This will appear as a preview of your blog post</p>
            </div>
            
            <div>
              <label htmlFor="content" className="block text-sm font-medium mb-2 text-gray-300">
                Blog Content *
              </label>
              <textarea
                id="content"
                name="content"
                value={formData.content}
                onChange={handleChange}
                required
                rows={10}
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400 transition-all duration-200 resize-none"
                placeholder="Share your thoughts, experiences, and insights here..."
              />
              <p className="text-xs text-gray-400 mt-1">Write engaging content that provides value to your readers</p>
            </div>
          </div>
        );
      
      case 'media':
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="image" className="block text-sm font-medium mb-2 text-gray-300">
                Featured Image URL
              </label>
              <input
                type="url"
                id="image"
                name="image"
                value={formData.image}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400 transition-all duration-200"
                placeholder="https://example.com/your-image.jpg"
              />
              <p className="text-xs text-gray-400 mt-1">Add a compelling image to make your post stand out</p>
              
              {formData.image && (
                <div className="mt-4">
                  <p className="text-sm text-gray-300 mb-2">Preview:</p>
                  <div className="relative overflow-hidden rounded-xl border border-gray-600">
                    <img 
                      src={formData.image} 
                      alt="Blog post preview" 
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                      onLoad={(e) => {
                        e.target.style.display = 'block';
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div>
              <label htmlFor="tags" className="block text-sm font-medium mb-2 text-gray-300">
                Tags
              </label>
              <input
                type="text"
                id="tags"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-gray-800 text-white placeholder-gray-400 transition-all duration-200"
                placeholder="food, cooking, recipes, healthy"
              />
              <p className="text-xs text-gray-400 mt-1">Separate tags with commas to help readers find your content</p>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-900 rounded-2xl p-1">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center mb-6">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            return (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                    index < currentStep 
                      ? 'bg-green-500 text-white shadow-lg' 
                      : index === currentStep 
                        ? 'bg-orange-500 text-white shadow-lg' 
                        : 'bg-gray-700 text-gray-400'
                  }`}>
                    {index < currentStep ? <Check size={20} /> : <StepIcon size={20} />}
                  </div>
                  <span className={`text-xs mt-2 transition-colors duration-300 ${
                    index <= currentStep ? 'text-white' : 'text-gray-500'
                  }`}>
                    Step {index + 1}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-1 mx-4 transition-all duration-300 ${
                    index < currentStep ? 'bg-green-500' : 'bg-gray-700'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
        
        <div className="text-center">
          <h3 className="text-xl font-bold text-white mb-1">{steps[currentStep].title}</h3>
          <p className="text-gray-400 text-sm">{steps[currentStep].description}</p>
        </div>
      </div>

      {/* Form Content */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-700">
        <div>
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handlePrevious}
              className="flex items-center gap-2 px-6 py-3 text-gray-300 bg-gray-800 rounded-xl hover:bg-gray-700 transition-all duration-200"
            >
              <ChevronLeft size={20} />
              Previous
            </button>
          )}
        </div>

        <div className="flex gap-3">
          {onCancel && (
            <button 
              type="button" 
              onClick={onCancel}
              className="px-6 py-3 text-gray-300 bg-gray-800 rounded-xl hover:bg-gray-700 transition-all duration-200"
            >
              Cancel
            </button>
          )}
          
          {currentStep < steps.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={!validateStep(currentStep)}
              className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              Next
              <ChevronRight size={20} />
            </button>
          ) : (
            <button 
              type="button"
              onClick={handleFinalSubmit}
              disabled={isSubmitting || createBlogMutation.isPending || !validateStep(currentStep)}
              className="flex items-center gap-2 px-8 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              {isSubmitting || createBlogMutation.isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Check size={20} />
                  Publish Blog Post
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogForm;
