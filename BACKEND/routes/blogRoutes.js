const express = require('express');
const {
  getBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  likeBlogPost,
  addComment,
  likeComment,
} = require('../controllers/blogController');
const { protect, admin } = require('../middleware/authMiddleware');
const BlogPost = require('../models/BlogPost');

const router = express.Router();

// Debug endpoint to see all unique authors
router.get('/debug/authors', async (req, res) => {
  try {
    const authors = await BlogPost.distinct('author');
    res.json({ authors });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.route('/')
  .get(getBlogPosts)
  .post(protect, createBlogPost);

router.route('/:id')
  .get(getBlogPostById)
  .put(protect, admin, updateBlogPost)
  .delete(protect, admin, deleteBlogPost);

router.post('/:id/like', protect, likeBlogPost);
router.post('/:id/comments', protect, addComment);
router.post('/comments/:id/like', protect, likeComment);

module.exports = router;
