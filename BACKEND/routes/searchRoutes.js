const express = require('express');
const router = express.Router();
const {
  globalSearch,
  searchUsers,
  searchPosts
} = require('../controllers/searchController');

// Global search
router.get('/global', globalSearch);

// Specific searches
router.get('/users', searchUsers);
router.get('/posts', searchPosts);

module.exports = router;
