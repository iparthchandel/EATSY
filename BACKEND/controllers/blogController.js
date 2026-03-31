const asyncHandler = require('express-async-handler');
const BlogPost = require('../models/BlogPost');
const Comment = require('../models/Comment');

// @desc    Get all blog posts
// @route   GET /api/blog
// @access  Public
const getBlogPosts = asyncHandler(async (req, res) => {
  const { author, authorId } = req.query;
  let filter = {};
  
  if (author) {
    // Try to match by exact name, partial name, or email
    const User = require('../models/User');
    const user = await User.findOne({ 
      $or: [
        { name: { $regex: `^${author}$`, $options: 'i' } },
        { name: author },
        { email: author }
      ]
    });
    
    if (user) {
      // If we found a user, search by their name
      filter = {
        $or: [
          { author: { $regex: `^${user.name}$`, $options: 'i' } },
          { authorId: user._id }
        ]
      };
    } else {
      // Fallback to fuzzy search
      filter.author = { $regex: author, $options: 'i' };
    }
  } else if (authorId) {
    // Filter by authorId for new posts
    filter.authorId = authorId;
  }
  
  const blogPosts = await BlogPost.find(filter).sort({ createdAt: -1 });
  
  // Debug log
  if (author || authorId) {
    console.log('Blog filter query - Author:', author, 'AuthorId:', authorId);
    console.log('Filter object:', JSON.stringify(filter));
    console.log('Found posts:', blogPosts.length);
  }
  
  res.json(blogPosts);
});

// @desc    Get single blog post
// @route   GET /api/blog/:id
// @access  Public
const getBlogPostById = asyncHandler(async (req, res) => {
  const blogPost = await BlogPost.findById(req.params.id).populate('comments');

  if (blogPost) {
    res.json(blogPost);
  } else {
    res.status(404);
    throw new Error('Blog post not found');
  }
});

// @desc    Create new blog post
// @route   POST /api/blog
// @access  Private
const createBlogPost = asyncHandler(async (req, res) => {
  const { title, image, excerpt, content, author, tags, category, rating } = req.body;

  // Validate required fields
  if (!title || !excerpt || !content || !author) {
    res.status(400);
    throw new Error('Please provide all required fields: title, excerpt, content, and author');
  }

  // Ensure tags is an array and has at least one tag
  const tagArray = Array.isArray(tags) ? tags : (tags ? [tags] : ['general']);
  
  const blogPost = new BlogPost({
    title,
    image: image || 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df',
    excerpt,
    content,
    author,
    authorId: req.user._id,
    tags: tagArray,
    category: category || 'general',
    rating: rating || 5,
    readTime: `${Math.ceil(content.length / 1000)} min read`,
  });

  const createdBlogPost = await blogPost.save();
  console.log('Blog post created successfully:', createdBlogPost);
  res.status(201).json(createdBlogPost);
});

// @desc    Update a blog post
// @route   PUT /api/blog/:id
// @access  Private/Admin
const updateBlogPost = asyncHandler(async (req, res) => {
  const { title, image, excerpt, content, author, tags, rating } = req.body;

  const blogPost = await BlogPost.findById(req.params.id);

  if (blogPost) {
    blogPost.title = title || blogPost.title;
    blogPost.image = image || blogPost.image;
    blogPost.excerpt = excerpt || blogPost.excerpt;
    blogPost.content = content || blogPost.content;
    blogPost.author = author || blogPost.author;
    blogPost.tags = tags || blogPost.tags;
    blogPost.rating = rating || blogPost.rating;
    
    if (content && content !== blogPost.content) {
      blogPost.readTime = `${Math.ceil(content.length / 1000)} min read`;
    }

    const updatedBlogPost = await blogPost.save();
    res.json(updatedBlogPost);
  } else {
    res.status(404);
    throw new Error('Blog post not found');
  }
});

// @desc    Delete a blog post
// @route   DELETE /api/blog/:id
// @access  Private/Admin
const deleteBlogPost = asyncHandler(async (req, res) => {
  const blogPost = await BlogPost.findById(req.params.id);

  if (blogPost) {
    // Delete all comments associated with this blog post
    await Comment.deleteMany({ blogPost: req.params.id });
    
    await blogPost.remove();
    res.json({ message: 'Blog post removed' });
  } else {
    res.status(404);
    throw new Error('Blog post not found');
  }
});

// @desc    Like a blog post
// @route   POST /api/blog/:id/like
// @access  Private
const likeBlogPost = asyncHandler(async (req, res) => {
  const blogPost = await BlogPost.findById(req.params.id);

  if (blogPost) {
    blogPost.likes += 1;
    const updatedBlogPost = await blogPost.save();
    res.json({ likes: updatedBlogPost.likes });
  } else {
    res.status(404);
    throw new Error('Blog post not found');
  }
});

// @desc    Add comment to a blog post
// @route   POST /api/blog/:id/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const blogPost = await BlogPost.findById(req.params.id);

  if (blogPost) {
    const comment = new Comment({
      content,
      blogPost: req.params.id,
      user: req.user._id,
      author: req.user.name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${req.user.name}`,
    });

    const savedComment = await comment.save();
    
    // Add comment to blog post
    blogPost.comments.push(savedComment._id);
    await blogPost.save();
    
    res.status(201).json(savedComment);
  } else {
    res.status(404);
    throw new Error('Blog post not found');
  }
});

// @desc    Like a comment
// @route   POST /api/blog/comments/:id/like
// @access  Private
const likeComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);

  if (comment) {
    comment.likes += 1;
    const updatedComment = await comment.save();
    res.json({ likes: updatedComment.likes });
  } else {
    res.status(404);
    throw new Error('Comment not found');
  }
});

module.exports = {
  getBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  likeBlogPost,
  addComment,
  likeComment,
};
