const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  likePost,
  unlikePost,
  getLikeCount,
  isLikedByUser,
  addComment,
  getComments,
  deleteComment
} = require('../controllers/blogInteractionController');

// Like routes
router.post('/:postId/like', protect, likePost);
router.delete('/:postId/like', protect, unlikePost);
router.get('/:postId/like/count', getLikeCount);
router.get('/:postId/like/status', protect, isLikedByUser);

// Comment routes
router.post('/:postId/comments', protect, addComment);
router.get('/:postId/comments', getComments);
router.delete('/comments/:commentId', protect, deleteComment);

module.exports = router;
