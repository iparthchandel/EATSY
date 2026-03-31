import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ChevronLeft } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BlogService } from '../services/BlogService';
import { AuthContext } from '../context/AuthContext';

const CreatePost = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { currentUser } = useContext(AuthContext) || {};
  
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    image: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?q=80&w=1000',
    author: '',
    tags: ''
  });
  
  const createPostMutation = useMutation({
    mutationFn: async (data) => {
      // Check if user is authenticated
      if (!currentUser) {
        toast.error('You must be logged in to create a post');
        navigate('/login', { state: { from: '/create-post' } });
        throw new Error('Authentication required');
      }
      
      const result = await BlogService.createBlog(data);
      
      // Check if the blog was saved to the database
      if (!result.savedToDatabase) {
        throw new Error(result.error || 'Failed to save blog to database');
      }
      
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] });
      toast.success('Blog post created successfully!');
      navigate('/blog');
    },
    onError: (error) => {
      console.error('Create post error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create post';
      
      if (errorMessage.includes('authentication') || error.response?.status === 401) {
        toast.error('You must be logged in as an admin to create posts');
      } else {
        toast.error(errorMessage);
      }
    }
  });
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content || !formData.author) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    createPostMutation.mutate({
      ...formData,
      excerpt: formData.excerpt || formData.content.substring(0, 100) + '...',
      category: 'general',
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : ['general']
    });
  };
  
  return (
    <div className="py-8 animate-fade-in">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 mb-6 hover:text-eatsy-primary transition-colors"
      >
        <ChevronLeft size={20} />
        <span>Back</span>
      </button>
      
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Create New Blog Post</h1>
      </div>
      
      <div className="glass p-6 rounded-lg max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="title" className="block font-medium">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
              placeholder="Enter post title"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="author" className="block font-medium">
              Author
            </label>
            <input
              id="author"
              name="author"
              type="text"
              required
              value={formData.author}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
              placeholder="Enter author name"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="image" className="block font-medium">
              Image URL
            </label>
            <input
              id="image"
              name="image"
              type="text"
              value={formData.image}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
              placeholder="Enter image URL"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="excerpt" className="block font-medium">
              Excerpt
            </label>
            <input
              id="excerpt"
              name="excerpt"
              type="text"
              required
              value={formData.excerpt}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
              placeholder="Brief description of the post"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="content" className="block font-medium">
              Content
            </label>
            <textarea
              id="content"
              name="content"
              rows={6}
              required
              value={formData.content}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
              placeholder="Write your post content here..."
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="tags" className="block font-medium">
              Tags
            </label>
            <input
              id="tags"
              name="tags"
              type="text"
              value={formData.tags}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
              placeholder="Enter tags (comma-separated)"
            />
            <p className="text-xs text-muted-foreground">
              Separate tags with commas, e.g.: Italian, Cooking, Food Guide
            </p>
          </div>
          
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/blog')}
              className="px-4 py-2 border border-input rounded-md hover:bg-muted transition-colors"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={createPostMutation.isPending}
              className="btn-primary"
            >
              {createPostMutation.isPending ? 'Creating...' : 'Create Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;
