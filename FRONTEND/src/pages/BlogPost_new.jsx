import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { 
  ArrowLeft, Clock, User, Tag, Facebook, Twitter, Linkedin, 
  Heart, MessageSquare, Bookmark, ChevronLeft, ChevronRight,
  Calendar, Share2, Send, ThumbsUp, Eye, MoreHorizontal,
  Smile, Edit3, Flag, Award, Coffee, Zap, Fire, Star,
  ChefHat, Utensils, MapPin, Globe, Copy, LinkIcon,
  Plus, Minus, Quote, Volume2, VolumeX, Search, Sparkles,
  Users, TrendingUp, BookOpen, Reply, AlertCircle
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

// Enhanced Reaction Component
const ReactionButton = ({ icon: Icon, label, count, isActive, onClick, color = "blue" }) => {
  const colors = {
    red: isActive ? 'bg-red-500/20 text-red-600 border-red-500/50' : 'hover:bg-red-500/10 hover:text-red-600',
    blue: isActive ? 'bg-blue-500/20 text-blue-600 border-blue-500/50' : 'hover:bg-blue-500/10 hover:text-blue-600',
    yellow: isActive ? 'bg-yellow-500/20 text-yellow-600 border-yellow-500/50' : 'hover:bg-yellow-500/10 hover:text-yellow-600',
    purple: isActive ? 'bg-purple-500/20 text-purple-600 border-purple-500/50' : 'hover:bg-purple-500/10 hover:text-purple-600',
    green: isActive ? 'bg-green-500/20 text-green-600 border-green-500/50' : 'hover:bg-green-500/10 hover:text-green-600',
    orange: isActive ? 'bg-orange-500/20 text-orange-600 border-orange-500/50' : 'hover:bg-orange-500/10 hover:text-orange-600',
  };

  return (
    <motion.button
      onClick={onClick}
      className={`relative group flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300 ${colors[color]} ${isActive ? 'border-current shadow-lg' : 'border-transparent'}`}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        animate={isActive ? { scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] } : {}}
        transition={{ duration: 0.5 }}
      >
        <Icon size={18} />
      </motion.div>
      <span className="text-sm font-semibold">{count}</span>
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50">
        {label}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
      </div>
    </motion.button>
  );
};

// Enhanced Comment Component
const Comment = ({ comment, onReply, onLike, depth = 0 }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment?.likes || 0);
  const [showReplies, setShowReplies] = useState(false);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    onLike?.(comment?.id, !isLiked);
  };

  const handleReply = () => {
    if (replyContent.trim()) {
      onReply?.(comment?.id, replyContent);
      setReplyContent('');
      setShowReplyForm(false);
    }
  };

  const maxDepth = 2;
  const marginLeft = Math.min(depth, maxDepth) * 24;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
      style={{ marginLeft: `${marginLeft}px` }}
    >
      <div className="bg-white/5 backdrop-blur-lg border border-gray-700/50 rounded-xl p-6 hover:border-purple-500/30 transition-all duration-300">
        {/* Comment Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
              {comment?.author?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="font-semibold text-white">{comment?.author || 'Anonymous'}</p>
              <p className="text-sm text-gray-400 flex items-center gap-1">
                <Clock size={12} />
                {comment?.createdAt ? new Date(comment.createdAt).toLocaleDateString() : 'Just now'}
              </p>
            </div>
          </div>
          <button className="p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
            <MoreHorizontal size={16} className="text-gray-400" />
          </button>
        </div>

        {/* Comment Content */}
        <div className="mb-4">
          <p className="text-gray-200 leading-relaxed">{comment?.content || 'This is a sample comment.'}</p>
        </div>

        {/* Comment Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.button
              onClick={handleLike}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all duration-300 ${
                isLiked 
                  ? 'bg-red-500/20 text-red-500 border border-red-500/50' 
                  : 'hover:bg-gray-700/50 text-gray-400'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
              <span className="text-sm">{likeCount}</span>
            </motion.button>

            <motion.button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-blue-500/10 hover:text-blue-400 text-gray-400 transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Reply size={16} />
              <span className="text-sm">Reply</span>
            </motion.button>

            {comment?.replies?.length > 0 && (
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
              >
                {showReplies ? 'Hide' : 'Show'} {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
              </button>
            )}
          </div>

          <button className="p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
            <Flag size={14} className="text-gray-400" />
          </button>
        </div>

        {/* Reply Form */}
        <AnimatePresence>
          {showReplyForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-gray-700/50"
            >
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  U
                </div>
                <div className="flex-1">
                  <textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full p-3 bg-gray-800/50 border border-gray-600/50 rounded-lg resize-none focus:outline-none focus:border-purple-500/50 text-white placeholder-gray-400"
                    rows={3}
                  />
                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      onClick={() => setShowReplyForm(false)}
                      className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleReply}
                      disabled={!replyContent.trim()}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nested Replies */}
        <AnimatePresence>
          {showReplies && comment?.replies && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4"
            >
              {comment.replies.map((reply, index) => (
                <Comment
                  key={index}
                  comment={reply}
                  onReply={onReply}
                  onLike={onLike}
                  depth={depth + 1}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [readingProgress, setReadingProgress] = useState(0);
  const [reactions, setReactions] = useState({
    love: { count: 42, active: false },
    helpful: { count: 28, active: false },
    inspiring: { count: 15, active: false },
    delicious: { count: 67, active: false },
    easy: { count: 34, active: false }
  });
  const [bookmarked, setBookmarked] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [newComment, setNewComment] = useState('');
  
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

  const handleCommentSubmit = () => {
    if (!currentUser) {
      toast.error('Please log in to comment');
      navigate('/login', { state: { from: `/blog/${id}` } });
      return;
    }
    
    if (newComment.trim()) {
      toast.success('Comment added successfully!');
      setNewComment('');
    }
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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-white/10 rounded w-1/4"></div>
              <div className="h-12 bg-white/10 rounded w-3/4"></div>
              <div className="h-64 bg-white/10 rounded"></div>
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-4 bg-white/10 rounded"></div>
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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 flex items-center justify-center">
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold text-white mb-4">Oops! Recipe not found</h2>
          <p className="text-gray-400 mb-6">The recipe you're looking for might have been moved or deleted.</p>
          <button 
            onClick={() => navigate('/blog')}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all duration-300"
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

  const comments = Array.isArray(blog.comments) ? blog.comments : [
    {
      id: 1,
      author: 'Sarah Johnson',
      content: 'This recipe is absolutely amazing! Made it for dinner last night and my family loved it. The instructions were clear and easy to follow.',
      createdAt: new Date().toISOString(),
      likes: 12,
      replies: [
        {
          id: 2,
          author: 'Chef EATSY',
          content: 'Thank you so much, Sarah! I\'m thrilled that your family enjoyed it. That\'s exactly what cooking is all about! 👨‍🍳',
          createdAt: new Date().toISOString(),
          likes: 5
        }
      ]
    },
    {
      id: 3,
      author: 'Mike Chen',
      content: 'Perfect for a weekend cooking project! The flavors are incredible and the presentation tips really helped.',
      createdAt: new Date().toISOString(),
      likes: 8
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl animate-pulse animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse animation-delay-4000"></div>
      </div>

      {/* Enhanced Reading Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 z-50 shadow-lg"
        style={{ width: `${readingProgress}%` }}
        initial={{ width: 0 }}
        animate={{ width: `${readingProgress}%` }}
      />
      
      {/* Floating Action Buttons */}
      <div className="fixed right-6 top-1/2 transform -translate-y-1/2 z-40 space-y-3">
        {/* Font Size Controls */}
        <motion.div 
          className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl shadow-xl p-3 space-y-2"
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <motion.button
            onClick={() => setFontSize(prev => Math.min(prev + 2, 24))}
            className="block w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 transition-all duration-300 flex items-center justify-center text-white"
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
          >
            <Plus size={18} />
          </motion.button>
          <motion.button
            onClick={() => setFontSize(prev => Math.max(prev - 2, 12))}
            className="block w-10 h-10 rounded-xl bg-white/20 hover:bg-white/30 transition-all duration-300 flex items-center justify-center text-white"
            whileHover={{ scale: 1.1, rotate: -5 }}
            whileTap={{ scale: 0.9 }}
          >
            <Minus size={18} />
          </motion.button>
        </motion.div>

        {/* Audio Control */}
        <motion.button
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center"
          whileHover={{ scale: 1.1, rotate: 10 }}
          whileTap={{ scale: 0.9 }}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
        >
          {isPlaying ? <VolumeX size={22} /> : <Volume2 size={22} />}
        </motion.button>

        {/* Bookmark */}
        <motion.button
          onClick={() => setBookmarked(!bookmarked)}
          className={`w-14 h-14 rounded-2xl shadow-xl transition-all duration-300 flex items-center justify-center ${
            bookmarked 
              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-yellow-500/25' 
              : 'bg-white/10 backdrop-blur-lg border border-white/20 text-white hover:bg-white/20'
          }`}
          whileHover={{ scale: 1.1, rotate: bookmarked ? -10 : 10 }}
          whileTap={{ scale: 0.9 }}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Bookmark size={22} fill={bookmarked ? 'currentColor' : 'none'} />
        </motion.button>

        {/* Share */}
        <div className="relative">
          <motion.button
            onClick={() => setShowShareMenu(!showShareMenu)}
            className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center"
            whileHover={{ scale: 1.1, rotate: 10 }}
            whileTap={{ scale: 0.9 }}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Share2 size={22} />
          </motion.button>

          <AnimatePresence>
            {showShareMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 20 }}
                className="absolute right-16 top-0 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-3 space-y-2 min-w-[180px]"
              >
                <button
                  onClick={() => handleShare('facebook')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-blue-600/80 hover:bg-blue-600 text-white transition-all duration-200"
                >
                  <Facebook size={18} />
                  <span className="font-medium">Facebook</span>
                </button>
                <button
                  onClick={() => handleShare('twitter')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-sky-500/80 hover:bg-sky-500 text-white transition-all duration-200"
                >
                  <Twitter size={18} />
                  <span className="font-medium">Twitter</span>
                </button>
                <button
                  onClick={() => handleShare('linkedin')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-blue-700/80 hover:bg-blue-700 text-white transition-all duration-200"
                >
                  <Linkedin size={18} />
                  <span className="font-medium">LinkedIn</span>
                </button>
                <button
                  onClick={() => handleShare('copy')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-gray-600/80 hover:bg-gray-600 text-white transition-all duration-200"
                >
                  <Copy size={18} />
                  <span className="font-medium">Copy Link</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Enhanced Back Button */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link 
              to="/blog" 
              className="inline-flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all duration-300 group"
            >
              <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
              <span className="font-medium">Back to all recipes</span>
            </Link>
          </motion.div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Hero Section with Enhanced Design */}
              <motion.div
                className="relative overflow-hidden rounded-3xl bg-white/5 backdrop-blur-lg border border-white/20 mb-8"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/10"></div>
                
                <div className="relative p-8 lg:p-12">
                  {/* Category Badge */}
                  <motion.div 
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-400/30 rounded-full text-purple-300 text-sm font-medium mb-6"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <ChefHat size={16} />
                    {blog?.category || 'Recipe'}
                  </motion.div>

                  {/* Title */}
                  <motion.h1 
                    className="text-4xl lg:text-6xl font-bold text-white mb-6 leading-tight"
                    style={{ fontSize: `${fontSize * 2.5}px` }}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {blog?.title}
                  </motion.h1>

                  {/* Meta Information */}
                  <motion.div 
                    className="flex flex-wrap items-center gap-6 text-gray-300 mb-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <div className="flex items-center gap-2">
                      <User size={16} />
                      <span className="font-medium">{blog?.author || 'Chef EATSY'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>{formatDate(blog?.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} />
                      <span>5 min read</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Eye size={16} />
                      <span>{blog?.views || 0} views</span>
                    </div>
                  </motion.div>

                  {/* Enhanced Reaction Buttons */}
                  <motion.div 
                    className="flex flex-wrap gap-3"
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
                      icon={Fire}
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
                  className="relative overflow-hidden rounded-3xl mb-8 group"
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
                className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-3xl p-8 lg:p-12 mb-8"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                <div 
                  className="prose prose-lg prose-invert max-w-none text-gray-200 leading-relaxed"
                  style={{ fontSize: `${fontSize}px` }}
                  dangerouslySetInnerHTML={{ __html: blog?.content || blog?.description }}
                />
              </motion.div>

              {/* Enhanced Comments Section */}
              <motion.div
                className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-3xl p-8 lg:p-12"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.8 }}
              >
                <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                  <MessageSquare size={24} />
                  Comments ({comments.length})
                </h3>

                {/* Comment Form */}
                <div className="mb-8 p-6 bg-white/5 backdrop-blur-lg border border-white/20 rounded-2xl">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                      {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Share your thoughts about this recipe..."
                        className="w-full p-4 bg-white/10 border border-white/20 rounded-xl resize-none focus:outline-none focus:border-purple-500/50 text-white placeholder-gray-400 min-h-[120px]"
                        rows={4}
                      />
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex items-center gap-4">
                          <button className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
                            <Smile size={18} />
                            <span className="text-sm">Add emoji</span>
                          </button>
                        </div>
                        <div className="flex gap-3">
                          <button 
                            onClick={() => setNewComment('')}
                            className="px-6 py-2 text-gray-400 hover:text-white transition-colors"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={handleCommentSubmit}
                            disabled={!newComment.trim()}
                            className="px-8 py-2 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
                          >
                            Post Comment
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comments List */}
                <div className="space-y-6">
                  {comments.length > 0 ? (
                    comments.map((comment, index) => (
                      <Comment
                        key={comment.id || index}
                        comment={comment}
                        onLike={handleCommentLike}
                        onReply={handleCommentReply}
                        depth={0}
                      />
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <MessageSquare size={48} className="mx-auto text-gray-600 mb-4" />
                      <p className="text-gray-400 text-lg">No comments yet. Be the first to share your thoughts!</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Enhanced Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-8 space-y-6">
                {/* Author Card */}
                <motion.div
                  className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-2xl p-6"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <div className="text-center">
                    <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold">
                      {blog?.author?.charAt(0)?.toUpperCase() || 'C'}
                    </div>
                    <h4 className="text-xl font-bold text-white mb-2">{blog?.author || 'Chef EATSY'}</h4>
                    <p className="text-gray-400 text-sm mb-4">Master Chef & Recipe Creator</p>
                    
                    <div className="grid grid-cols-3 gap-4 text-center mb-6">
                      <div>
                        <div className="text-lg font-bold text-white">127</div>
                        <div className="text-xs text-gray-400">Recipes</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-white">45K</div>
                        <div className="text-xs text-gray-400">Followers</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-white">4.9</div>
                        <div className="text-xs text-gray-400">Rating</div>
                      </div>
                    </div>

                    <button className="w-full py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-xl font-medium transition-all duration-300 transform hover:scale-105">
                      Follow Chef
                    </button>
                  </div>
                </motion.div>

                {/* Table of Contents */}
                <motion.div
                  className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-2xl p-6"
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.0 }}
                >
                  <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <BookOpen size={18} />
                    Recipe Guide
                  </h4>
                  <ul className="space-y-3">
                    <li><a href="#ingredients" className="text-gray-400 hover:text-purple-400 transition-colors text-sm">Ingredients</a></li>
                    <li><a href="#instructions" className="text-gray-400 hover:text-purple-400 transition-colors text-sm">Instructions</a></li>
                    <li><a href="#tips" className="text-gray-400 hover:text-purple-400 transition-colors text-sm">Pro Tips</a></li>
                    <li><a href="#nutrition" className="text-gray-400 hover:text-purple-400 transition-colors text-sm">Nutrition Facts</a></li>
                  </ul>
                </motion.div>

                {/* Related Posts */}
                {relatedBlogs.length > 0 && (
                  <motion.div
                    className="bg-white/5 backdrop-blur-lg border border-white/20 rounded-2xl p-6"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 }}
                  >
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <TrendingUp size={18} />
                      Related Recipes
                    </h4>
                    <div className="space-y-4">
                      {relatedBlogs.slice(0, 3).map((relatedBlog, index) => (
                        <Link
                          key={relatedBlog._id}
                          to={`/blog/${relatedBlog._id}`}
                          className="group block"
                        >
                          <div className="flex gap-3 p-3 rounded-xl hover:bg-white/10 transition-all duration-300">
                            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                              <img 
                                src={relatedBlog.image || '/placeholder.svg'} 
                                alt={relatedBlog.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="font-medium text-white text-sm group-hover:text-purple-400 transition-colors line-clamp-2 mb-1">
                                {relatedBlog.title}
                              </h5>
                              <p className="text-xs text-gray-400">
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
            className="mt-12 pt-8 border-t border-white/20"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            <div className="flex justify-between items-center">
              <Link 
                to="/blog" 
                className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all duration-300 group"
              >
                <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
                <span className="font-medium">Previous Recipe</span>
              </Link>
              <Link 
                to="/blog" 
                className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all duration-300 group"
              >
                <span className="font-medium">Next Recipe</span>
                <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BlogPost;
