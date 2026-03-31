import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import AddBlogButton from '../components/blog/AddBlogButton';
import BlogForm from '../components/blog/BlogForm';
import SearchBar from '../components/SearchBar';
import ConnectButton from '../components/ConnectButton';
import BlogLikeComment from '../components/BlogLikeComment';
import LiveChat from '../components/LiveChat';
import { toast } from 'sonner';
import { 
  Clock, User, Tag, Search, Calendar, ArrowRight, BookOpen, ChevronRight, 
  Heart, MessageSquare, Share2, Bookmark, TrendingUp, MapPin, Star,
  Sparkles, Users, Image as ImageIcon, Smile, Send, MessageCircle,
  Filter, Globe, Flame, Award, Crown, ChefHat, Utensils, Plus
} from 'lucide-react';

// Format date helper
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const formatTimeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffInMinutes = Math.floor((now - date) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'now';
  if (diffInMinutes < 60) return `${diffInMinutes}m`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`;
  if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d`;
  return formatDate(dateString);
};

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12
    }
  }
};

const floatingVariants = {
  hidden: { y: 100, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: 'spring', bounce: 0.4 }
  }
};

// Modern Post Creator Component - Opens full BlogForm modal
const PostCreator = ({ onPostSubmit }) => {
  const { user } = useContext(AuthContext);
  const [isFormOpen, setIsFormOpen] = useState(false);

  if (!user) return null;

  const handleFormSuccess = (newBlog) => {
    setIsFormOpen(false);
    if (onPostSubmit) {
      onPostSubmit(newBlog);
    }
  };

  return (
    <>
      <motion.div 
        className="bg-card border border-border rounded-2xl p-6 mb-8 shadow-sm post-creator cursor-pointer hover:border-eatsy-primary/50 transition-colors duration-300"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => setIsFormOpen(true)}
      >
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-600 to-orange-700 flex items-center justify-center text-white font-bold text-lg shadow-lg">
            {user?.name?.charAt(0) || 'U'}
          </div>
          
          <div className="flex-1 flex items-center">
            <input
              type="text"
              readOnly
              placeholder="Share your culinary thoughts..."
              className="w-full p-4 bg-muted/50 border border-border rounded-xl text-lg placeholder:text-muted-foreground text-foreground focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </motion.div>

      {/* Blog Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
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
                  onClick={() => setIsFormOpen(false)} 
                  className="p-2 hover:bg-gray-800 rounded-full transition-colors duration-200"
                >
                  <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto max-h-[calc(95vh-120px)] bg-gray-900">
                <BlogForm 
                  onSubmit={handleFormSuccess} 
                  onCancel={() => setIsFormOpen(false)} 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

// Top Rated Restaurants Section
const TopRestaurants = () => {
  const { data: restaurants, isLoading } = useQuery({
    queryKey: ['top-restaurants'],
    queryFn: async () => {
      const response = await api.get('/restaurants?featured=true&limit=6');
      return response.data;
    }
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-card rounded-2xl p-4 animate-pulse border border-border">
            <div className="w-full h-40 bg-muted rounded-xl mb-4"></div>
            <div className="h-4 bg-muted rounded mb-2"></div>
            <div className="h-3 bg-muted rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <motion.div 
      className="bg-card rounded-3xl p-8 mb-12 border border-border shadow-sm"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Crown className="text-orange-600" size={32} />
            Featured Restaurants
          </h2>
          <p className="text-muted-foreground mt-2">Discover amazing dining experiences</p>
        </div>
        <Link 
          to="/restaurants" 
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-full font-medium hover:shadow-lg transition-all duration-300"
        >
          View All <ChevronRight size={16} />
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants?.data?.slice(0, 6).map((restaurant, index) => (
          <motion.div
            key={restaurant._id}
            className="bg-card rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group border border-border"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="relative">
              <img 
                src={restaurant.image} 
                alt={restaurant.name}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
              <div className="absolute top-4 left-4">
                <span className="bg-orange-600 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 shadow-lg">
                  <Star size={14} fill="currentColor" />
                  {restaurant.rating}</span>
              </div>
              <div className="absolute top-4 right-4">
                <span className="bg-background/80 backdrop-blur-sm text-foreground px-3 py-1 rounded-full text-sm border border-border">
                  {restaurant.priceLevel}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-lg text-foreground group-hover:text-orange-600 transition-colors">
                  {restaurant.name}
                </h3>
                <ChefHat className="text-orange-700" size={20} />
              </div>
              
              <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
                {restaurant.description}
              </p>
              
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Utensils size={14} />
                  {restaurant.cuisine}
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Clock size={14} />
                  {restaurant.deliveryTime}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

// Modern Blog Post Card (Twitter-like)
const ModernBlogCard = ({ blog, onLike, onComment, onShare, onConnect }) => {
  return (
    <motion.article 
      className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
      variants={itemVariants}
      whileHover={{ y: -2 }}
    >
      {/* Post Header */}
      <div className="p-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
              {blog.author?.charAt(0) || 'A'}
            </div>
            <div>
              <p className="font-semibold text-xs text-foreground">{blog.author || "Anonymous"}</p>
              <p className="text-muted-foreground text-xs flex items-center gap-1">
                <Globe size={10} />
                {formatTimeAgo(blog.createdAt)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {blog.category && (
              <span className="bg-blue-600/10 text-blue-600 px-2 py-0.5 rounded-full text-xs font-medium border border-blue-600/20">
                {blog.category.charAt(0).toUpperCase() + blog.category.slice(1)}
              </span>
            )}
            {blog.authorId && (
              <ConnectButton
                userId={blog.authorId}
                userName={blog.author || "User"}
                userAvatar={blog.authorAvatar}
                onChatOpen={onConnect}
              />
            )}
            {blog.authorId && (
              <button 
                onClick={async () => {
                  try {
                    const response = await api.post(`/chat/conversation/${blog.authorId}`);
                    if (response.data.success) {
                      toast.success('Added to your chat list');
                      // Dispatch event to refresh chat conversations
                      window.dispatchEvent(new CustomEvent('refreshChats'));
                    }
                  } catch (error) {
                    toast.error('Failed to add to chat');
                  }
                }}
                className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-full transition-colors text-blue-600 hover:text-blue-700"
                title="Message"
              >
                <MessageCircle size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Post Content */}
        <Link to={`/blog/${blog._id}`} className="block group">
          <h2 className="font-bold text-sm mb-2 text-foreground group-hover:text-blue-600 transition-colors leading-tight line-clamp-2">
            {blog.title}
          </h2>
          
          {blog.excerpt && (
            <p className="text-muted-foreground mb-3 leading-relaxed text-xs line-clamp-2">
              {blog.excerpt}
            </p>
          )}
        </Link>

        {/* Post Image */}
        {blog.image && (
          <Link to={`/blog/${blog._id}`} className="block mb-3">
            <div className="relative overflow-hidden rounded-lg">
              <img 
                src={blog.image} 
                alt={blog.title}
                className="w-full h-32 object-cover hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent"></div>
            </div>
          </Link>
        )}

        {/* Like & Comment Component */}
        <div className="mb-3">
          <BlogLikeComment 
            postId={blog._id} 
            initialLikes={blog.likes || 0}
            onLikesChange={onLike}
          />
        </div>
      </div>
    </motion.article>
  );
};

// Trending Topics Sidebar
const TrendingSidebar = () => {
  const trendingTopics = [
    { tag: 'FoodieLife', posts: 1234, color: 'from-orange-500 to-orange-600' },
    { tag: 'RecipeShare', posts: 892, color: 'from-orange-600 to-orange-700' },
    { tag: 'RestaurantReview', posts: 756, color: 'from-orange-500 to-red-600' },
    { tag: 'StreetFood', posts: 634, color: 'from-red-500 to-orange-600' },
    { tag: 'Vegan', posts: 421, color: 'from-orange-700 to-red-700' }
  ];

  return (
    <div className="space-y-6">
      {/* Trending Topics */}
      <motion.div 
        className="bg-card rounded-2xl p-6 border border-border shadow-sm"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-foreground">
          <TrendingUp className="text-orange-600" />
          Trending Topics
        </h3>
        <div className="space-y-3">
          {trendingTopics.map((topic, index) => (
            <motion.div
              key={topic.tag}
              className="flex items-center justify-between p-3 rounded-xl hover:bg-muted transition-all duration-300 cursor-pointer group"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${topic.color}`}></div>
                <span className="font-medium text-foreground group-hover:text-orange-600 transition-colors">
                  #{topic.tag}
                </span>
              </div>
              <span className="text-muted-foreground text-sm">
                {topic.posts.toLocaleString()}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Who to Follow */}
      <motion.div 
        className="bg-card rounded-2xl p-6 border border-border shadow-sm"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-foreground">
          <Users className="text-orange-700" />
          Who to Follow
        </h3>
        <div className="space-y-4">
          {[
            { name: 'Chef Maria', handle: '@chefmaria', followers: '12.5K', avatar: 'M' },
            { name: 'FoodCritic Pro', handle: '@foodcritic', followers: '8.3K', avatar: 'F' },
            { name: 'Vegan Kitchen', handle: '@vegankitchen', followers: '15.2K', avatar: 'V' }
          ].map((user, index) => (
            <div key={user.handle} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-600 to-orange-700 flex items-center justify-center text-white font-bold">
                  {user.avatar}
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">{user.name}</p>
                  <p className="text-muted-foreground text-xs">{user.handle}</p>
                </div>
              </div>
              <button className="px-4 py-1 bg-orange-600 text-white rounded-full text-sm font-medium hover:bg-orange-700 transition-colors">
                Follow
              </button>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

// Trending/Popular post card
const TrendingCard = ({ blog }) => {
  if (!blog) return null;

  return (
    <div className="flex gap-3 items-center group mb-5">
      <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
        <Link to={`/blog/${blog._id}`}>
          <img 
            src={blog.image} 
            alt={blog.title} 
            className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" 
          />
        </Link>
      </div>
      <div className="flex-1">
        <div className="text-xs text-muted-foreground mb-1 flex items-center justify-between">
          <span className="capitalize">{blog.category}</span>
          <span>{formatDate(blog.createdAt).split(',')[0]}</span>
        </div>
        <Link to={`/blog/${blog._id}`} className="block group">
          <h3 className="font-medium line-clamp-2 group-hover:text-eatsy-primary transition-colors">
            {blog.title}
          </h3>
        </Link>
      </div>
    </div>
  );
};

// Newsletter signup component
const NewsletterSignup = () => {
  const [email, setEmail] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Thanks for subscribing!');
    setEmail('');
  };
  
  return (
    <div className="bg-card rounded-xl p-6 shadow-sm mb-8">
      <h3 className="text-lg font-bold mb-3">Subscribe to Newsletter</h3>
      <p className="text-muted-foreground text-sm mb-4">
        Get the latest posts and updates delivered to your inbox.
      </p>
      <form onSubmit={handleSubmit}>
        <div className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            required
            className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-eatsy-primary"
          />
          <button 
            type="submit"
            className="bg-eatsy-primary text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-eatsy-primary/90 transition-colors"
          >
            Subscribe
          </button>
        </div>
      </form>
    </div>
  );
};

// Main Blog page component
const Blog = () => {
  const { user } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [activeChat, setActiveChat] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isCreateBlogModalOpen, setIsCreateBlogModalOpen] = useState(false);

  // Fetch blogs
  const { data: blogsData, isLoading, error, refetch } = useQuery({
    queryKey: ['blogs', searchTerm, selectedCategory, sortBy],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      params.append('sort', sortBy);
      
      const response = await api.get(`/blog?${params.toString()}`);
      console.log('Blogs API response:', response.data);
      return response.data;
    },
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Handle both direct array response and wrapped response
  const blogs = Array.isArray(blogsData) ? blogsData : (blogsData?.data || []);
  console.log('Processed blogs:', blogs);

  // Handle post submission
  const handlePostSubmit = (newPost) => {
    refetch();
  };

  // Handle interactions
  const handleLike = (blogId, isLiked) => {
    // Implement like functionality
    toast.success(isLiked ? 'Post liked!' : 'Post unliked!');
  };

  const handleComment = (blogId, comment) => {
    // Implement comment functionality
    toast.success('Comment added!');
  };

  // Handle connect with user from ConnectButton
  const onConnect = (chatData) => {
    console.log('onConnect called with chatData:', chatData);
    
    // chatData comes from ConnectButton's onChatOpen callback
    // It already contains the other user and conversation _id
    if (!chatData || !chatData._id) {
      console.error('Invalid chat data received:', chatData);
      toast.error('Failed to open chat');
      return;
    }
    
    // Ensure participants is an array
    let participants = chatData.participants || [];
    
    // If participants is not an array or is empty, fetch full chat data
    if (!Array.isArray(participants) || participants.length === 0) {
      console.log('Fetching full chat data...');
      api.get(`/chat/${chatData._id}`)
        .then(response => {
          if (response.data.success) {
            setActiveChat(response.data.chat);
            setIsChatOpen(true);
          }
        })
        .catch(error => {
          console.error('Error fetching chat:', error);
          // Still try to show chat with available data
          setActiveChat({
            ...chatData,
            participants: participants.length > 0 ? participants : [user]
          });
          setIsChatOpen(true);
        });
    } else {
      // Ensure both users are in participants array
      const hasCurrentUser = participants.some(p => p._id === user?._id);
      const updatedParticipants = hasCurrentUser ? participants : [user, ...participants];
      
      setActiveChat({
        ...chatData,
        participants: updatedParticipants
      });
      setIsChatOpen(true);
    }
  };

  const handleShare = (blog) => {
    // Implement share functionality
    if (navigator.share) {
      navigator.share({
        title: blog.title,
        text: blog.excerpt,
        url: window.location.origin + `/blog/${blog._id}`
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + `/blog/${blog._id}`);
      toast.success('Link copied to clipboard!');
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16 text-center">
          <div className="max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-destructive mb-4">Oops! Something went wrong</h2>
            <p className="text-muted-foreground mb-6">We couldn't load the blog posts. Please try again.</p>
            <button 
              onClick={() => refetch()}
              className="bg-eatsy-primary text-white px-6 py-3 rounded-full font-medium hover:bg-eatsy-primary/90 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Enhanced Hero Section with Curved Edges */}
      <div className="relative overflow-hidden">
        {/* Gradient Background with Curved Bottom - Reduced Height */}
        <div className="bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 text-white relative pb-16">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 opacity-15">
            <div className="absolute top-8 left-10 text-4xl animate-bounce">🍕</div>
            <div className="absolute top-12 right-20 text-3xl animate-pulse">🍔</div>
            <div className="absolute bottom-16 left-1/4 text-3xl animate-bounce delay-100">🍜</div>
            <div className="absolute top-1/2 right-1/4 text-4xl animate-pulse delay-200">🍰</div>
            <div className="absolute bottom-20 right-10 text-3xl animate-bounce delay-300">🥗</div>
            <div className="absolute top-20 left-1/3 text-2xl animate-sparkle delay-75">✨</div>
            <div className="absolute bottom-24 left-1/2 text-3xl animate-float">🍣</div>
            <div className="absolute top-1/4 right-1/3 text-2xl animate-sparkle delay-150">⭐</div>
          </div>

          {/* Floating Food Icons with Enhanced Animation */}
          <div className="absolute inset-0 pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [-20, 20, -20],
                  x: [-10, 10, -10],
                  rotate: [0, 180, 360],
                  scale: [0.8, 1.1, 0.8],
                }}
                transition={{
                  duration: 6 + i * 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.3,
                }}
              >
                <div className="text-lg opacity-30 filter drop-shadow-lg">
                  {['🍕', '🍔', '🍜', '🍰', '🥗', '🍣', '🌮', '🍪'][i]}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Animated Gradient Orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-56 h-56 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
            <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-gradient-to-r from-indigo-500/20 to-blue-500/20 rounded-full blur-3xl animate-pulse delay-500"></div>
          </div>

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"></div>

          {/* CSS Particle Effects */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 5}s`,
                  animationDuration: `${3 + Math.random() * 4}s`
                }}
              >
                <div className="w-1.5 h-1.5 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full opacity-60 shadow-lg"></div>
              </div>
            ))}
          </div>
          
          <div className="container mx-auto px-4 py-12 relative z-10">
            <motion.div 
              className="text-center max-w-5xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              {/* Hero Badge */}
              <motion.div
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 mb-6"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Sparkles className="text-blue-300" size={16} />
                <span className="text-xs font-medium">Join 10K+ Food Enthusiasts</span>
                <Crown className="text-yellow-300" size={14} />
              </motion.div>

              {/* Main Title with Gradient Text */}
              <motion.h1 
                className="text-4xl md:text-6xl font-black mb-4 leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <span className="bg-gradient-to-r from-white via-blue-200 to-purple-200 bg-clip-text text-transparent animate-gradient bg-300% filter drop-shadow-lg">
                  Food Stories
                </span>
                <br />
                <span className="text-white/90 text-3xl md:text-4xl filter drop-shadow-md">
                  & Adventures
                </span>
              </motion.h1>

              {/* Subtitle with Icons */}
              <motion.div
                className="flex flex-wrap items-center justify-center gap-4 text-sm md:text-base text-white/80 mb-8 max-w-3xl mx-auto"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center gap-2">
                  <ChefHat className="text-blue-300" size={18} />
                  <span>Share Recipes</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="text-purple-300" size={18} />
                  <span>Discover Places</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="text-pink-300" size={18} />
                  <span>Connect with Foodies</span>
                </div>
              </motion.div>
              
              {/* Advanced Search Bar with User & Post Search */}
              <motion.div 
                className="relative max-w-2xl mx-auto mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <SearchBar
                  onUserSelect={async (selectedUser) => {
                    try {
                      // Create/get conversation with the selected user
                      const response = await api.post(`/chat/conversation/${selectedUser._id}`);
                      console.log('Chat response:', response.data);
                      if (response.data.success && response.data.chat) {
                        console.log('Setting active chat:', response.data.chat);
                        setActiveChat(response.data.chat);
                        setIsChatOpen(true);
                      } else {
                        console.log('Invalid response structure:', response.data);
                        toast.error('Invalid chat response');
                      }
                    } catch (error) {
                      console.error('Error creating chat:', error);
                      toast.error('Failed to open chat');
                    }
                  }}
                  onPostSelect={(post) => {
                    window.location.hash = `#post-${post._id}`;
                    const postElement = document.querySelector(`[data-post-id="${post._id}"]`);
                    if (postElement) {
                      postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                />
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                className="flex flex-col sm:flex-row justify-center gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
              >
                <motion.button
                  onClick={() => setIsCreateBlogModalOpen(true)}
                  className="group relative bg-white text-blue-600 px-6 py-2.5 rounded-2xl font-bold hover:bg-blue-50 transition-all duration-300 flex items-center justify-center gap-2 shadow-xl hover:shadow-blue-500/25 overflow-hidden text-sm"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  <motion.div
                    className="group-hover:rotate-90 transition-transform duration-300"
                  >
                    <Plus size={18} />
                  </motion.div>
                  Share Your Story
                  <motion.div
                    className="group-hover:translate-x-1 transition-transform duration-300"
                  >
                    <ArrowRight size={16} />
                  </motion.div>
                </motion.button>
                
                <motion.button
                  onClick={() => window.scrollTo({ top: window.innerHeight * 0.7, behavior: 'smooth' })}
                  className="group relative bg-white/10 backdrop-blur-md text-white px-6 py-2.5 rounded-2xl font-bold hover:bg-white/20 transition-all duration-300 flex items-center justify-center gap-2 border border-white/20 hover:border-white/40 overflow-hidden text-sm"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                  <motion.div
                    className="group-hover:scale-110 transition-transform duration-300"
                  >
                    <BookOpen size={18} />
                  </motion.div>
                  Explore Stories
                  <motion.div
                    className="group-hover:translate-y-[-2px] transition-transform duration-300"
                  >
                    <TrendingUp size={16} />
                  </motion.div>
                </motion.button>
              </motion.div>
            </motion.div>
          </div>

          {/* Curved Bottom Edge */}
          <div className="absolute bottom-0 left-0 w-full overflow-hidden">
            <svg
              className="relative block w-full h-16"
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
            >
              <path
                d="M0,0 C150,120 300,60 600,60 C900,60 1050,120 1200,0 L1200,120 L0,120 Z"
                fill="rgb(var(--background))"
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Top Restaurants Section */}
        <TopRestaurants />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Post Creator - Always visible */}
            <PostCreator onPostSubmit={handlePostSubmit} />

            {/* Filter Bar */}
            <motion.div 
              className="bg-card rounded-2xl p-6 border border-border shadow-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Filter size={20} className="text-muted-foreground" />
                  <div className="flex items-center gap-2">
                    {['all', 'recipes', 'reviews', 'tips', 'food-thoughts'].map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                          selectedCategory === category
                            ? 'bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-lg'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                        }`}
                      >
                        {category.charAt(0).toUpperCase() + category.slice(1).replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 bg-background border border-border rounded-full text-sm focus:border-eatsy-primary focus:ring-2 focus:ring-eatsy-primary/20 outline-none"
                >
                  <option value="latest">Latest</option>
                  <option value="popular">Most Popular</option>
                  <option value="trending">Trending</option>
                </select>
              </div>
            </motion.div>

            {/* Blog Posts */}
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {isLoading ? (
                // Loading skeleton
                <>
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-card rounded-xl p-4 animate-pulse border border-border">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 bg-muted rounded-full"></div>
                        <div className="space-y-1">
                          <div className="h-3 bg-muted rounded w-20"></div>
                          <div className="h-2 bg-muted rounded w-16"></div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded w-3/4"></div>
                        <div className="h-3 bg-muted rounded w-full"></div>
                        <div className="h-3 bg-muted rounded w-2/3"></div>
                      </div>
                      <div className="h-32 bg-muted rounded-lg mt-3"></div>
                    </div>
                  ))}
                </>
              ) : blogs.length === 0 ? (
                <div className="col-span-full">
                  <motion.div 
                    className="text-center py-16"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Sparkles className="mx-auto text-muted-foreground mb-4" size={48} />
                    <h3 className="text-2xl font-bold mb-2 text-foreground">No posts yet</h3>
                    <p className="text-muted-foreground mb-8">Be the first to share your food story!</p>
                    
                    {/* Always show create post buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <button 
                        onClick={() => {
                          const postCreator = document.querySelector('.post-creator');
                          if (postCreator) {
                            postCreator.scrollIntoView({ behavior: 'smooth' });
                            postCreator.querySelector('textarea')?.focus();
                          } else {
                            // If no post creator, scroll to top where the hero create button is
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-full font-medium hover:shadow-lg transition-all duration-300 flex items-center gap-2 justify-center"
                      >
                        <Plus size={20} />
                        Create Your First Post
                      </button>
                      <button 
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="border border-blue-600 text-blue-600 px-8 py-3 rounded-full font-medium hover:bg-blue-600 hover:text-white transition-all duration-300 flex items-center gap-2 justify-center"
                      >
                        <Search size={20} />
                        Explore Content
                      </button>
                    </div>
                  </motion.div>
                </div>
                ) : (
                blogs.map((blog) => (
                  <ModernBlogCard
                    key={blog._id}
                    blog={blog}
                    onLike={handleLike}
                    onComment={handleComment}
                    onShare={handleShare}
                    onConnect={(chat) => {
                      setActiveChat(chat);
                      setIsChatOpen(true);
                    }}
                  />
                ))
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <TrendingSidebar />
          </div>
        </div>
      </div>

      {/* Live Chat Component */}
      <AnimatePresence>
        {isChatOpen && activeChat && (
          <LiveChat
            chat={activeChat}
            onClose={() => setIsChatOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Create Blog Modal */}
      <AnimatePresence>
        {isCreateBlogModalOpen && (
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
                  onClick={() => setIsCreateBlogModalOpen(false)} 
                  className="p-2 hover:bg-gray-800 rounded-full transition-colors duration-200"
                >
                  <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto max-h-[calc(95vh-120px)] bg-gray-900">
                <BlogForm 
                  onSubmit={(newBlog) => {
                    setIsCreateBlogModalOpen(false);
                    handlePostSubmit(newBlog);
                  }} 
                  onCancel={() => setIsCreateBlogModalOpen(false)} 
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <AnimatePresence>
        <motion.div
          className="fixed bottom-8 left-8 z-50"
          variants={floatingVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          <AddBlogButton onBlogCreated={handlePostSubmit} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Blog;
