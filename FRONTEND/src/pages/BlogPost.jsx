import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { 
  ArrowLeft, Clock, User, Tag, Facebook, Twitter, Linkedin, 
  Heart, MessageSquare, Bookmark, ChevronLeft, ChevronRight,
  Calendar, Share2, Send, Eye, MoreHorizontal,
  Smile, Edit3, Flag, Award, Coffee, Zap, Flame, Star,
  ChefHat, Utensils, MapPin, Globe, Copy, ExternalLink,
  Plus, Minus, Quote, Volume2, VolumeX, Search, Sparkles,
  Users, TrendingUp, BookOpen, Reply, AlertCircle
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

// Enhanced Reaction Component
const ReactionButton = ({ icon: Icon, label, count, isActive, onClick, color = "blue" }) => {
  const colors = {
    red: isActive ? 'bg-red-500/20 text-red-600 border-red-500/50 dark:bg-red-500/30 dark:text-red-400' : 'hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-500/20 dark:hover:text-red-400',
    blue: isActive ? 'bg-blue-500/20 text-blue-600 border-blue-500/50 dark:bg-blue-500/30 dark:text-blue-400' : 'hover:bg-blue-500/10 hover:text-blue-600 dark:hover:bg-blue-500/20 dark:hover:text-blue-400',
    yellow: isActive ? 'bg-yellow-500/20 text-yellow-600 border-yellow-500/50 dark:bg-yellow-500/30 dark:text-yellow-400' : 'hover:bg-yellow-500/10 hover:text-yellow-600 dark:hover:bg-yellow-500/20 dark:hover:text-yellow-400',
    purple: isActive ? 'bg-purple-500/20 text-purple-600 border-purple-500/50 dark:bg-purple-500/30 dark:text-purple-400' : 'hover:bg-purple-500/10 hover:text-purple-600 dark:hover:bg-purple-500/20 dark:hover:text-purple-400',
    green: isActive ? 'bg-green-500/20 text-green-600 border-green-500/50 dark:bg-green-500/30 dark:text-green-400' : 'hover:bg-green-500/10 hover:text-green-600 dark:hover:bg-green-500/20 dark:hover:text-green-400',
    orange: isActive ? 'bg-orange-500/20 text-orange-600 border-orange-500/50 dark:bg-orange-500/30 dark:text-orange-400' : 'hover:bg-orange-500/10 hover:text-orange-600 dark:hover:bg-orange-500/20 dark:hover:text-orange-400',
  };

  return (
    <motion.button
      onClick={onClick}
      className={`relative group flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border transition-all duration-300 text-xs sm:text-sm ${colors[color]} ${isActive ? 'border-current shadow-lg' : 'border-transparent'}`}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        animate={isActive ? { scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] } : {}}
        transition={{ duration: 0.5 }}
      >
        <Icon size={16} className="sm:w-5 sm:h-5" />
      </motion.div>
      <span className="font-semibold">{count}</span>
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 sm:px-3 py-1 sm:py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50">
        {label}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
      </div>
    </motion.button>
  );
};
const EnhancedComment = ({ comment, onLike, onReply, depth = 0 }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment.likes || 0);
  const [showOptions, setShowOptions] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
    if (onLike) onLike(comment.id, !liked);
  };

  const handleReply = (e) => {
    e.preventDefault();
    if (replyText.trim()) {
      onReply(comment.id, replyText);
      setReplyText('');
      setShowReplyForm(false);
    }
  };

  const maxDepth = 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${depth > 0 ? 'ml-8 border-l-2 border-gray-200 dark:border-gray-700 pl-4' : ''} ${depth >= maxDepth ? 'ml-0 border-l-0 pl-0' : ''}`}
    >
      <div className="group p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
        <div className="flex items-start gap-3">
          <motion.div 
            className="relative"
            whileHover={{ scale: 1.05 }}
          >
            <img 
              src={comment.authorAvatar || `https://ui-avatars.com/api/?name=${comment.author}&background=random`} 
              alt={comment.author} 
              className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/20" 
            />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-gray-900 dark:text-white">{comment.author}</h4>
                <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs rounded-full">
                  Verified
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(comment.date || Date.now()).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              
              <div className="relative">
                <button
                  onClick={() => setShowOptions(!showOptions)}
                  className="p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-all"
                >
                  <MoreHorizontal size={16} />
                </button>
                
                <AnimatePresence>
                  {showOptions && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="absolute right-0 top-8 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10"
                    >
                      <button className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                        <Flag size={12} /> Report
                      </button>
                      <button className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                        <Edit3 size={12} /> Edit
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            
            <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">{comment.content}</p>
            
            <div className="flex items-center gap-4">
              <motion.button 
                onClick={handleLike}
                className={`flex items-center gap-1 text-sm transition-colors ${liked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                <span>{likeCount}</span>
              </motion.button>
              
              <motion.button 
                onClick={() => setShowReplyForm(!showReplyForm)}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-blue-500 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <MessageSquare size={16} />
                <span>Reply</span>
              </motion.button>
              
              <motion.button 
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-purple-500 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Award size={16} />
                <span>Award</span>
              </motion.button>
            </div>
          </div>
        </div>
        
        <AnimatePresence>
          {showReplyForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleReply}
              className="mt-4 ml-13"
            >
              <div className="flex gap-3">
                <img 
                  src="https://ui-avatars.com/api/?name=You&background=random" 
                  alt="Your avatar"
                  className="w-8 h-8 rounded-full object-cover" 
                />
                <div className="flex-1">
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows="3"
                  />
                  <div className="flex justify-end gap-2 mt-2">
                    <button 
                      type="button"
                      onClick={() => setShowReplyForm(false)}
                      className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                    >
                      <Send size={14} /> Reply
                    </button>
                  </div>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      
      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && depth < maxDepth && (
        <div className="mt-2">
          {comment.replies.map(reply => (
            <EnhancedComment 
              key={reply.id} 
              comment={reply} 
              onLike={onLike}
              onReply={onReply}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
};

// Enhanced Comment Form
const EnhancedCommentForm = ({ onSubmit }) => {
  const [comment, setComment] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [emoji, setEmoji] = useState('');
  const { currentUser } = useContext(AuthContext) || {};
  
  const emojis = ['😍', '🤤', '👨‍🍳', '🔥', '💯', '🙌', '😋', '🤩'];
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      onSubmit(comment + (emoji ? ` ${emoji}` : ''));
      setComment('');
      setEmoji('');
      setIsExpanded(false);
    }
  };
  
  const avatarUrl = currentUser?.avatar || "https://ui-avatars.com/api/?name=You&background=random";
  const userName = currentUser?.name || "Guest User";
  
  return (
    <motion.div 
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center gap-3 mb-4">
        <img 
          src={avatarUrl} 
          alt={userName}
          className="w-12 h-12 rounded-full object-cover ring-2 ring-blue-500/20" 
        />
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">Share your thoughts</h3>
          <p className="text-sm text-gray-500">Join the conversation about this recipe</p>
        </div>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="What did you think about this recipe? Share your experience..."
            className="w-full p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-800 resize-none transition-all"
            rows={isExpanded ? "4" : "2"}
            required
          />
          
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Quick reactions:</span>
                    <div className="flex gap-1">
                      {emojis.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setEmoji(emoji === em ? '' : em)}
                          className={`p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors ${emoji === em ? 'bg-blue-100 dark:bg-blue-900' : ''}`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{comment.length}/500</span>
                    <button 
                      type="button"
                      onClick={() => {
                        setIsExpanded(false);
                        setComment('');
                        setEmoji('');
                      }}
                      className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={!comment.trim()}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <Send size={16} /> Post Comment
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </form>
    </motion.div>
  );
};

// Simple Comment Form Component
const CommentForm = ({ onSubmit }) => {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await onSubmit(comment.trim());
        setComment('');
      } catch (error) {
        console.error('Error submitting comment:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your thoughts about this recipe..."
        className="w-full p-4 bg-white/80 dark:bg-gray-700/80 border border-orange-200 dark:border-orange-600 rounded-xl resize-none focus:outline-none focus:border-orange-500 dark:focus:border-orange-400 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 min-h-[120px]"
        rows={4}
        disabled={isSubmitting}
        maxLength={500}
      />
      <div className="flex justify-between items-center mt-4">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
          >
            <Smile size={18} />
            <span className="text-sm">Add emoji</span>
          </button>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {comment.length}/500
          </span>
        </div>
        <div className="flex gap-3">
          <button 
            type="button"
            onClick={() => setComment('')}
            className="px-6 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            disabled={isSubmitting}
          >
            Clear
          </button>
          <button 
            type="submit"
            disabled={!comment.trim() || isSubmitting}
            className="px-8 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Posting...
              </>
            ) : (
              <>
                <Send size={16} />
                Post Comment
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [readingProgress, setReadingProgress] = useState(0);
  const [reactions, setReactions] = useState({
    love: { count: 0, active: false },
    helpful: { count: 0, active: false },
    inspiring: { count: 0, active: false },
    delicious: { count: 0, active: false },
    easy: { count: 0, active: false }
  });
  const [bookmarked, setBookmarked] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  
  const { currentUser } = useContext(AuthContext) || {};
  
  // Fetch the blog post with React Query
  const { 
    data: blog, 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ['blog', id],
    queryFn: async () => {
      try {
        console.log("Fetching blog post with ID:", id);
        const response = await api.get(`/blog/${id}`);
        console.log("Blog post data:", response.data);
        return response.data;
      } catch (error) {
        console.error("Error fetching blog post:", error);
        throw error;
      }
    },
    enabled: !!id
  });
  
  // Fetch related blogs
  const { data: relatedBlogs = [] } = useQuery({
    queryKey: ['relatedBlogs', blog?.category],
    queryFn: async () => {
      try {
        const response = await api.get('/blog');
        return response.data
          .filter(b => b._id !== id && b.category === blog.category)
          .slice(0, 4);
      } catch (error) {
        console.error("Error fetching related blogs:", error);
        return [];
      }
    },
    enabled: !!blog?.category
  });
  
  // Like blog post mutation
  const likeMutation = useMutation({
    mutationFn: async () => {
      return await api.post(`/blog/${id}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['blog', id]);
      toast.success('Blog post liked!');
    },
    onError: (error) => {
      toast.error('Failed to like post: ' + (error.message || 'Unknown error'));
    }
  });
  
  // Add comment mutation
  const commentMutation = useMutation({
    mutationFn: async (content) => {
      console.log('Submitting comment:', content);
      console.log('Current user:', currentUser);
      console.log('Token:', localStorage.getItem('token'));
      
      if (!currentUser) {
        throw new Error('Please log in to comment');
      }
      
      return await api.post(`/blog/${id}/comments`, { content });
    },
    onSuccess: (data) => {
      console.log('Comment added successfully:', data);
      queryClient.invalidateQueries(['blog', id]);
      toast.success('Comment added successfully!');
    },
    onError: (error) => {
      console.error('Comment submission error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to add comment';
      toast.error('Failed to add comment: ' + errorMessage);
    }
  });
  
  // Track reading progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setReadingProgress(Math.min(progress, 100));
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleReaction = (type) => {
    setReactions(prev => ({
      ...prev,
      [type]: {
        count: prev[type].active ? prev[type].count - 1 : prev[type].count + 1,
        active: !prev[type].active
      }
    }));
  };

  const handleCommentSubmit = (content) => {
    console.log('handleCommentSubmit called with:', content);
    console.log('Current user:', currentUser);
    
    if (!content || content.trim() === '') {
      toast.error('Please enter a comment');
      return;
    }
    
    if (!currentUser) {
      toast.error('Please log in to comment');
      navigate('/login', { state: { from: `/blog/${id}` } });
      return;
    }
    
    commentMutation.mutate(content.trim());
  };

  const handleCommentLike = (commentId, liked) => {
    console.log(`${liked ? 'Liked' : 'Unliked'} comment ${commentId}`);
  };

  const handleCommentReply = (commentId, content) => {
    console.log(`Reply to comment ${commentId}: ${content}`);
  };

  const handleShare = (platform) => {
    const url = window.location.href;
    const title = blog?.title || 'Check out this amazing recipe!';
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      copy: url
    };

    if (platform === 'copy') {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    } else {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
    setShowShareMenu(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-orange-200 dark:bg-orange-800 rounded w-1/4 mb-4"></div>
              <div className="h-12 bg-orange-200 dark:bg-orange-800 rounded w-3/4 mb-6"></div>
              <div className="h-64 bg-orange-200 dark:bg-orange-800 rounded mb-6"></div>
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-4 bg-orange-200 dark:bg-orange-800 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Oops! Recipe not found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The recipe you're looking for might have been moved or deleted.</p>
          <button 
            onClick={() => navigate('/blog')}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-300"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Recipes
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', 
      month: 'long', 
      day: 'numeric'
    });
  };

  const comments = Array.isArray(blog.comments) ? blog.comments : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-orange-600/20 rounded-full blur-3xl animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-400/10 rounded-full blur-3xl animate-pulse animation-delay-4000"></div>
      </div>

      {/* Enhanced Reading Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 z-50 shadow-lg"
        style={{ width: `${readingProgress}%` }}
        initial={{ width: 0 }}
        animate={{ width: `${readingProgress}%` }}
      />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Enhanced Back Button */}
          <motion.div 
            className="mb-6 sm:mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link 
              to="/blog" 
              className="inline-flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2 sm:py-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300 group shadow-lg text-sm sm:text-base"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform duration-300" />
              <span className="font-medium">Back to all recipes</span>
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 lg:gap-8">
            {/* Main Content */}
            <div className="xl:col-span-3 order-2 xl:order-1">
              {/* Hero Section with Enhanced Design */}
              <motion.div
                className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-orange-200 dark:border-orange-700 mb-6 sm:mb-8 shadow-xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-orange-600/10"></div>
                
                <div className="relative p-4 sm:p-6 lg:p-8 xl:p-12">
                  {/* Category Badge */}
                  <motion.div 
                    className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-orange-500/20 to-orange-600/20 border border-orange-400/30 rounded-full text-orange-700 dark:text-orange-300 text-xs sm:text-sm font-medium mb-4 sm:mb-6"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <ChefHat size={14} className="sm:w-4 sm:h-4" />
                    {blog?.category || 'Recipe'}
                  </motion.div>

                  {/* Title */}
                  <motion.h1 
                    className="text-2xl sm:text-3xl lg:text-4xl xl:text-6xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 leading-tight"
                    style={{ fontSize: `${Math.max(fontSize * 1.5, 18)}px` }}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {blog?.title}
                  </motion.h1>

                  {/* Meta Information */}
                  <motion.div 
                    className="flex flex-wrap items-center gap-3 sm:gap-4 lg:gap-6 text-gray-600 dark:text-gray-400 mb-6 sm:mb-8 text-sm sm:text-base"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <User size={14} className="sm:w-4 sm:h-4" />
                      <span className="font-medium">{blog?.author || 'Chef EATSY'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Calendar size={14} className="sm:w-4 sm:h-4" />
                      <span>{formatDate(blog?.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Clock size={14} className="sm:w-4 sm:h-4" />
                      <span>5 min read</span>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Eye size={14} className="sm:w-4 sm:h-4" />
                      <span>{blog?.views || 0} views</span>
                    </div>
                  </motion.div>

                  {/* Enhanced Reaction Buttons */}
                  <motion.div 
                    className="flex flex-wrap gap-2 sm:gap-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <ReactionButton
                      icon={Heart}
                      label="Love this recipe"
                      count={reactions.love.count}
                      isActive={reactions.love.active}
                      onClick={() => handleReaction('love')}
                      color="red"
                    />
                    <ReactionButton
                      icon={Star}
                      label="Amazing"
                      count={reactions.helpful.count}
                      isActive={reactions.helpful.active}
                      onClick={() => handleReaction('helpful')}
                      color="yellow"
                    />
                    <ReactionButton
                      icon={Smile}
                      label="Made me smile"
                      count={reactions.inspiring.count}
                      isActive={reactions.inspiring.active}
                      onClick={() => handleReaction('inspiring')}
                      color="blue"
                    />
                    <ReactionButton
                      icon={Zap}
                      label="Super easy"
                      count={reactions.delicious.count}
                      isActive={reactions.delicious.active}
                      onClick={() => handleReaction('delicious')}
                      color="purple"
                    />
                    <ReactionButton
                      icon={Flame}
                      label="Trending"
                      count={reactions.easy.count}
                      isActive={reactions.easy.active}
                      onClick={() => handleReaction('easy')}
                      color="orange"
                    />
                  </motion.div>
                </div>
              </motion.div>

              {/* Featured Image */}
              {blog?.image && (
                <motion.div
                  className="relative overflow-hidden rounded-2xl sm:rounded-3xl mb-6 sm:mb-8 group"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.8 }}
                >
                  <div className="aspect-video">
                    <img 
                      src={blog.image} 
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </motion.div>
              )}

              {/* Content */}
              <motion.div
                className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 xl:p-12 mb-6 sm:mb-8 shadow-xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                <div 
                  className="prose prose-sm sm:prose-lg prose-gray dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 leading-relaxed"
                  style={{ fontSize: `${Math.max(fontSize * 0.9, 14)}px` }}
                  dangerouslySetInnerHTML={{ __html: blog?.content || blog?.description }}
                />
              </motion.div>

              {/* Enhanced Comments Section */}
              <motion.div
                className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 xl:p-12 shadow-xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.8 }}
              >
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6 sm:mb-8 flex items-center gap-2 sm:gap-3">
                  <MessageSquare size={20} className="sm:w-6 sm:h-6" />
                  Comments ({comments.length})
                </h3>

                {/* Comment Form */}
                {currentUser ? (
                  <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-orange-50/50 dark:bg-orange-900/20 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl">
                    <div className="flex gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-white font-semibold text-base sm:text-lg flex-shrink-0">
                        {currentUser.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <CommentForm onSubmit={handleCommentSubmit} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 sm:mb-8 p-4 sm:p-6 bg-orange-50/50 dark:bg-orange-900/20 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl text-center">
                    <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm sm:text-base">Please log in to leave a comment</p>
                    <button 
                      onClick={() => navigate('/login', { state: { from: `/blog/${id}` } })}
                      className="px-4 sm:px-6 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg font-medium transition-all duration-300 text-sm sm:text-base"
                    >
                      Login to Comment
                    </button>
                  </div>
                )}

                {/* Comments List */}
                <div className="space-y-4 sm:space-y-6">
                  {comments.length > 0 ? (
                    comments.map((comment, index) => (
                      <EnhancedComment
                        key={comment.id || index}
                        comment={comment}
                        onLike={handleCommentLike}
                        onReply={handleCommentReply}
                        depth={0}
                      />
                    ))
                  ) : (
                    <div className="text-center py-8 sm:py-12">
                      <MessageSquare size={40} className="sm:w-12 sm:h-12 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
                      <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg">No comments yet. Be the first to share your thoughts!</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Enhanced Sidebar */}
            <div className="xl:col-span-1 order-1 xl:order-2">
              <div className="xl:sticky xl:top-8 space-y-4 sm:space-y-6">
                {/* Author Card */}
                <motion.div
                  className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <div className="text-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full mx-auto mb-3 sm:mb-4 flex items-center justify-center text-white text-lg sm:text-2xl font-bold">
                      {blog?.author?.charAt(0)?.toUpperCase() || 'C'}
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">{blog?.author || 'Chef EATSY'}</h4>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4">Master Chef & Recipe Creator</p>
                    
                    <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center mb-4 sm:mb-6">
                      <div>
                        <div className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">127</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Recipes</div>
                      </div>
                      <div>
                        <div className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">45K</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Followers</div>
                      </div>
                      <div>
                        <div className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">4.9</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Rating</div>
                      </div>
                    </div>

                    <button className="w-full py-2 sm:py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg sm:rounded-xl font-medium transition-all duration-300 transform hover:scale-105 text-sm sm:text-base">
                      Follow Chef
                    </button>
                  </div>
                </motion.div>

                {/* Table of Contents */}
                <motion.div
                  className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.0 }}
                >
                  <h4 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
                    <BookOpen size={16} className="sm:w-5 sm:h-5" />
                    Recipe Guide
                  </h4>
                  <ul className="space-y-2 sm:space-y-3">
                    <li><a href="#ingredients" className="text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm">Ingredients</a></li>
                    <li><a href="#instructions" className="text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm">Instructions</a></li>
                    <li><a href="#tips" className="text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm">Pro Tips</a></li>
                    <li><a href="#nutrition" className="text-gray-600 dark:text-gray-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-sm">Nutrition Facts</a></li>
                  </ul>
                </motion.div>

                {/* Related Posts */}
                {relatedBlogs.length > 0 && (
                  <motion.div
                    className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 }}
                  >
                    <h4 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
                      <TrendingUp size={16} className="sm:w-5 sm:h-5" />
                      Related Recipes
                    </h4>
                    <div className="space-y-3 sm:space-y-4">
                      {relatedBlogs.slice(0, 3).map((relatedBlog, index) => (
                        <Link
                          key={relatedBlog._id}
                          to={`/blog/${relatedBlog._id}`}
                          className="group block"
                        >
                          <div className="flex gap-3 p-2 sm:p-3 rounded-lg sm:rounded-xl hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300">
                            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0">
                              <img 
                                src={relatedBlog.image || '/placeholder.svg'} 
                                alt={relatedBlog.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="font-medium text-gray-900 dark:text-white text-sm group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2 mb-1">
                                {relatedBlog.title}
                              </h5>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {formatDate(relatedBlog.createdAt)}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Navigation */}
          <motion.div 
            className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-orange-200 dark:border-orange-700"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <Link 
                to="/blog" 
                className="w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2 sm:py-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300 group shadow-lg text-sm sm:text-base"
              >
                <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform duration-300" />
                <span className="font-medium">Previous Recipe</span>
              </Link>
              <Link 
                to="/blog" 
                className="w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2 sm:py-3 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg border border-orange-200 dark:border-orange-700 rounded-xl sm:rounded-2xl text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-300 group shadow-lg text-sm sm:text-base"
              >
                <span className="font-medium">Next Recipe</span>
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BlogPost;
