const mongoose = require('mongoose');
const dotenv = require('dotenv');
const BlogPost = require('../models/BlogPost');
const User = require('../models/User');

dotenv.config();

const migrateAuthorId = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eatsy');
    console.log('Connected to MongoDB');

    // Get all blog posts without authorId
    const postsWithoutAuthorId = await BlogPost.find({ authorId: { $exists: false } });
    console.log(`Found ${postsWithoutAuthorId.length} posts without authorId`);

    // For each post, find the author by name and set authorId
    for (const post of postsWithoutAuthorId) {
      const user = await User.findOne({ name: post.author });
      if (user) {
        post.authorId = user._id;
        await post.save();
        console.log(`Updated post "${post.title}" with authorId from user "${post.author}"`);
      } else {
        console.log(`Warning: Could not find user with name "${post.author}" for post "${post.title}"`);
      }
    }

    console.log('Migration completed!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrateAuthorId();
