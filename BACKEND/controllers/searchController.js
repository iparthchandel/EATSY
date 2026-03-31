const User = require('../models/User');
const BlogPost = require('../models/BlogPost');

// Global search for users and blog posts
exports.globalSearch = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 1) {
      return res.json({
        success: true,
        results: {
          users: [],
          posts: []
        }
      });
    }

    const searchQuery = q.trim();
    const regex = new RegExp(searchQuery, 'i');

    // Search users by name or email
    const users = await User.find(
      {
        $or: [
          { name: regex },
          { email: regex },
          { bio: regex }
        ]
      },
      'name email avatar bio _id'
    ).limit(5);

    // Search blog posts by text index or regex
    const posts = await BlogPost.find(
      {
        $or: [
          { title: regex },
          { excerpt: regex },
          { tags: regex },
          { content: regex }
        ]
      },
      'title excerpt image category _id author authorId tags createdAt'
    )
      .populate('authorId', 'name avatar')
      .limit(5);

    res.json({
      success: true,
      results: {
        users,
        posts
      }
    });
  } catch (error) {
    console.error('Error in globalSearch:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing search'
    });
  }
};

// Search users
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 1) {
      return res.json({
        success: true,
        users: []
      });
    }

    const searchQuery = q.trim();
    const regex = new RegExp(searchQuery, 'i');

    const users = await User.find(
      {
        $or: [
          { name: regex },
          { email: regex }
        ]
      },
      'name email avatar bio _id'
    ).limit(10);

    res.json({
      success: true,
      users
    });
  } catch (error) {
    console.error('Error in searchUsers:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching users'
    });
  }
};

// Search blog posts
exports.searchPosts = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 1) {
      return res.json({
        success: true,
        posts: []
      });
    }

    const searchQuery = q.trim();
    const regex = new RegExp(searchQuery, 'i');

    const posts = await BlogPost.find(
      {
        $or: [
          { title: regex },
          { excerpt: regex },
          { content: regex },
          { tags: regex }
        ]
      },
      'title excerpt image category _id author authorId tags createdAt likes'
    )
      .populate('authorId', 'name avatar')
      .sort({ likes: -1, createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      posts
    });
  } catch (error) {
    console.error('Error in searchPosts:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching posts'
    });
  }
};
