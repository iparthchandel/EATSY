const BlogPost = require('../models/BlogPost');
const BlogLike = require('../models/BlogLike');
const Comment = require('../models/Comment');
const User = require('../models/User');

// Like a blog post
exports.likePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    // Check if already liked
    const existingLike = await BlogLike.findOne({ blogPost: postId, user: userId });
    if (existingLike) {
      return res.status(400).json({
        success: false,
        message: 'Already liked this post'
      });
    }

    // Create like
    const like = new BlogLike({
      blogPost: postId,
      user: userId
    });
    await like.save();

    // Update blog post like count
    const blog = await BlogPost.findByIdAndUpdate(
      postId,
      { $inc: { likes: 1 } },
      { new: true }
    );

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('blog:liked', {
        postId,
        likes: blog.likes
      });
    }

    res.status(201).json({
      success: true,
      message: 'Post liked',
      likes: blog.likes
    });
  } catch (error) {
    console.error('Error liking post:', error);
    res.status(500).json({
      success: false,
      message: 'Error liking post'
    });
  }
};

// Unlike a blog post
exports.unlikePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    // Find and delete like
    const like = await BlogLike.findOneAndDelete({ blogPost: postId, user: userId });
    if (!like) {
      return res.status(404).json({
        success: false,
        message: 'Like not found'
      });
    }

    // Update blog post like count
    const blog = await BlogPost.findByIdAndUpdate(
      postId,
      { $inc: { likes: -1 } },
      { new: true }
    );

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('blog:unliked', {
        postId,
        likes: blog.likes
      });
    }

    res.json({
      success: true,
      message: 'Like removed',
      likes: blog.likes
    });
  } catch (error) {
    console.error('Error unliking post:', error);
    res.status(500).json({
      success: false,
      message: 'Error unliking post'
    });
  }
};

// Get like count
exports.getLikeCount = async (req, res) => {
  try {
    const { postId } = req.params;
    const count = await BlogLike.countDocuments({ blogPost: postId });
    
    res.json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Error getting like count:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting like count'
    });
  }
};

// Check if user has liked post
exports.isLikedByUser = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const like = await BlogLike.findOne({ blogPost: postId, user: userId });

    res.json({
      success: true,
      liked: !!like
    });
  } catch (error) {
    console.error('Error checking like status:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking like status'
    });
  }
};

// Add comment to blog post
exports.addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;
    const userId = req.user._id;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment content is required'
      });
    }

    // Create comment
    const comment = new Comment({
      content,
      author: userId,
      blogPost: postId
    });
    await comment.save();

    // Add to blog post
    const blog = await BlogPost.findByIdAndUpdate(
      postId,
      { $push: { comments: comment._id } },
      { new: true }
    ).populate({
      path: 'comments',
      populate: { path: 'author', select: 'name avatar' }
    });

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('blog:commented', {
        postId,
        comment: {
          _id: comment._id,
          content: comment.content,
          author: {
            _id: userId,
            name: req.user.name,
            avatar: req.user.avatar
          },
          createdAt: comment.createdAt
        }
      });
    }

    res.status(201).json({
      success: true,
      message: 'Comment added',
      comment: {
        _id: comment._id,
        content: comment.content,
        author: {
          _id: userId,
          name: req.user.name,
          avatar: req.user.avatar
        },
        createdAt: comment.createdAt
      }
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding comment'
    });
  }
};

// Get comments for a blog post
exports.getComments = async (req, res) => {
  try {
    const { postId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const comments = await Comment.find({ blogPost: postId })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Comment.countDocuments({ blogPost: postId });

    res.json({
      success: true,
      comments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error getting comments:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting comments'
    });
  }
};

// Delete comment
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user._id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is comment author
    if (comment.author.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment'
      });
    }

    // Remove comment from blog post
    await BlogPost.findByIdAndUpdate(
      comment.blogPost,
      { $pull: { comments: commentId } }
    );

    // Delete comment
    await Comment.findByIdAndDelete(commentId);

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.emit('blog:comment-deleted', {
        commentId,
        postId: comment.blogPost
      });
    }

    res.json({
      success: true,
      message: 'Comment deleted'
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting comment'
    });
  }
};
