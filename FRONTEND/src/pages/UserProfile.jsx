import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import { ArrowLeft, Mail, MessageCircle, Heart, MessageSquare, Phone } from 'lucide-react';
import { toast } from 'sonner';
import BlogLikeComment from '../components/BlogLikeComment';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useContext(AuthContext);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Fetch user data
  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const response = await api.get(`/auth/user/${userId}`);
      return response.data;
    },
  });

  // Extract user from userData
  const user = userData?.user || userData;

  // Fetch user's blog posts - filter by author name since that's what's stored in old posts
  const { data: blogsData, isLoading: blogsLoading } = useQuery({
    queryKey: ['user-blogs', user?.name],
    queryFn: async () => {
      if (!user?.name) return [];
      console.log('Fetching posts for author:', user.name);
      const response = await api.get(`/blog?author=${encodeURIComponent(user.name)}`);
      console.log('Posts found:', response.data);
      return response.data;
    },
    enabled: !!user?.name,
  });

  const blogs = Array.isArray(blogsData) ? blogsData : (blogsData?.data || []);

  const handleStartChat = async () => {
    if (!currentUser) {
      toast.error('Please login to chat');
      return;
    }
    
    if (currentUser._id === userId) {
      toast.error('Cannot chat with yourself');
      return;
    }

    try {
      const response = await api.post(`/chat/conversation/${userId}`);
      if (response.data.success) {
        // Navigate to chat page or open chat modal
        navigate('/chat', { state: { chatId: response.data.chat._id } });
      }
    } catch (error) {
      toast.error('Failed to start chat');
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading user profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">User not found</h2>
          <button
            onClick={() => navigate('/blog')}
            className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Back to Blog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40"
      >
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/blog')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition"
          >
            <ArrowLeft size={24} className="text-gray-700 dark:text-gray-300" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Profile</h1>
        </div>
      </motion.div>

      {/* User Info Card */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-8"
        >
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-600 to-orange-700 flex items-center justify-center text-white text-3xl font-bold">
                  {user.name?.charAt(0) || 'U'}
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {user.name}
              </h2>
              <div className="space-y-2 text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <Mail size={18} />
                  <span>{user.email}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-2">
                    <Phone size={18} />
                    <span>{user.phone}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {currentUser && currentUser._id !== userId && (
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={handleStartChat}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    <MessageCircle size={20} />
                    Message
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Posts Section */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            {user.name}'s Posts ({blogs.length})
          </h3>

          {blogsLoading ? (
            <div className="text-center py-12 text-gray-500">
              Loading posts...
            </div>
          ) : blogs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No posts yet
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <motion.article
                  key={blog._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition overflow-hidden group cursor-pointer"
                  onClick={() => navigate(`/blog/${blog._id}`)}
                >
                  {/* Image */}
                  {blog.image && (
                    <div className="relative overflow-hidden h-40 bg-gray-200 dark:bg-gray-700">
                      <img
                        src={blog.image}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-4">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {blog.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
                      {blog.excerpt}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-4">
                      <span className="capitalize bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                        {blog.category}
                      </span>
                      <span>
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Like & Comment */}
                    <BlogLikeComment
                      postId={blog._id}
                      initialLikes={blog.likes || 0}
                    />
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
