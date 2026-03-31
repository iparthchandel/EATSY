import React, { useState, useContext, useEffect } from 'react';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const BlogLikeComment = ({ postId, initialLikes = 0, onLikesChange }) => {
  const { user } = useContext(AuthContext);
  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Check if user has liked
  useEffect(() => {
    if (!user) return;
    checkLikeStatus();
  }, [postId, user]);

  const checkLikeStatus = async () => {
    try {
      const response = await api.get(`/blog-interactions/${postId}/like/status`);
      if (response.data.success) {
        setIsLiked(response.data.liked);
      }
    } catch (error) {
      console.error('Error checking like status:', error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error('Please login to like posts');
      return;
    }

    setIsLoading(true);
    try {
      if (isLiked) {
        // Unlike
        const response = await api.delete(`/blog-interactions/${postId}/like`);
        if (response.data.success) {
          setIsLiked(false);
          setLikes(response.data.likes);
          onLikesChange?.(response.data.likes);
          toast.success('Unliked');
        }
      } else {
        // Like
        const response = await api.post(`/blog-interactions/${postId}/like`);
        if (response.data.success) {
          setIsLiked(true);
          setLikes(response.data.likes);
          onLikesChange?.(response.data.likes);
          toast.success('Liked!');
        }
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      if (error.response?.status === 400) {
        setIsLiked(true);
      } else {
        toast.error('Failed to toggle like');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const loadComments = async () => {
    try {
      const response = await api.get(`/blog-interactions/${postId}/comments?limit=10`);
      if (response.data.success) {
        setComments(response.data.comments);
      }
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to comment');
      return;
    }

    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await api.post(`/blog-interactions/${postId}/comments`, {
        content: newComment
      });
      if (response.data.success) {
        setComments([response.data.comment, ...comments]);
        setNewComment('');
        toast.success('Comment added!');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const response = await api.delete(`/blog-interactions/comments/${commentId}`);
      if (response.data.success) {
        setComments(comments.filter(c => c._id !== commentId));
        toast.success('Comment deleted');
      }
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div className="space-y-4">
      {/* Like and Comment buttons */}
      <div className="flex items-center gap-4 text-sm">
        {/* Like Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleLike}
          disabled={isLoading}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition ${
            isLiked
              ? 'bg-red-100 text-red-600'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          <Heart
            size={16}
            className={isLiked ? 'fill-current' : ''}
          />
          <span>{likes}</span>
        </motion.button>

        {/* Comment Button */}
        <button
          onClick={() => {
            setShowComments(!showComments);
            if (!showComments && comments.length === 0) {
              loadComments();
            }
          }}
          className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
        >
          <MessageCircle size={16} />
          <span>{comments.length}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="space-y-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          {/* Comment Input */}
          {user && (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
              <button
                type="submit"
                disabled={isSubmittingComment || !newComment.trim()}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                Post
              </button>
            </form>
          )}

          {/* Comments List */}
          <div className="space-y-2">
            {comments.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No comments yet
              </p>
            ) : (
              comments.map((comment) => (
                <div key={comment._id} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-semibold text-sm dark:text-white">
                        {comment.author?.name || 'Anonymous'}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                        {comment.content}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {user && user._id === comment.author?._id && (
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded text-red-500 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogLikeComment;
