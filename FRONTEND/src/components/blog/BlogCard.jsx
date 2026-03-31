import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User } from 'lucide-react';

const BlogCard = ({ blog }) => {
  const { id, title, summary, imageUrl, author, category, createdAt } = blog;
  
  // Format the date
  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  return (
    <div className="bg-card rounded-xl shadow-sm overflow-hidden transition-all hover:-translate-y-1 hover:shadow-md">
      <Link to={`/blog/${id}`} className="block">
        <div className="h-48 overflow-hidden">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={title}
              className="w-full h-full object-cover transition-transform hover:scale-105" 
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">No image</span>
            </div>
          )}
        </div>
      </Link>
      
      <div className="p-5">
        <div className="mb-3">
          <span className="inline-block bg-eatsy-primary/10 text-eatsy-primary px-3 py-1 rounded-full text-xs font-medium">
            {category.split('-').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' ')}
          </span>
        </div>
        
        <Link to={`/blog/${id}`} className="block">
          <h3 className="text-xl font-semibold mb-2 hover:text-eatsy-primary transition-colors line-clamp-2">
            {title}
          </h3>
        </Link>
        
        <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
          {summary}
        </p>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center">
            <User size={14} className="mr-1" />
            <span>{author}</span>
          </div>
          <div className="flex items-center">
            <Calendar size={14} className="mr-1" />
            <span>{formattedDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;
