import React, { useState, useEffect, useRef } from 'react';
import { Search, User, FileText, X } from 'lucide-react';
import { api } from '../lib/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const SearchBar = ({ onUserSelect, onPostSelect, placeholder = 'Search users & posts...' }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ users: [], posts: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef(null);
  const debounceTimer = useRef(null);
  const navigate = useNavigate();

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults({ users: [], posts: [] });
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      try {
        const response = await api.get('/search/global', {
          params: { q: query }
        });
        if (response.data.success) {
          setResults(response.data.results);
          setIsOpen(true);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsLoading(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(debounceTimer.current);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectUser = (user) => {
    // Navigate to user profile
    navigate(`/user/${user._id}`);
    setQuery('');
    setIsOpen(false);
  };

  const handleSelectPost = (post) => {
    onPostSelect?.(post);
    navigate(`/blog/${post._id}`);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      <AnimatePresence>
        {isOpen && (query.trim() || isLoading) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
          >
            {isLoading ? (
              <div className="p-4 text-center text-gray-500">
                <div className="inline-block animate-spin">
                  <Search size={20} />
                </div>
              </div>
            ) : (results.users.length === 0 && results.posts.length === 0) ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                No results found
              </div>
            ) : (
              <>
                {/* Users Section */}
                {results.users.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 font-semibold text-sm text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-600">
                      <User size={14} className="inline mr-2" />
                      Users
                    </div>
                    {results.users.map((user) => (
                      <button
                        key={user._id}
                        onClick={() => handleSelectUser(user)}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 text-left border-b border-gray-100 dark:border-gray-700 transition flex items-center gap-3"
                      >
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-8 h-8 rounded-full"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm">
                            {user.name?.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="font-medium text-sm dark:text-white">{user.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{user.email}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Posts Section */}
                {results.posts.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 font-semibold text-sm text-gray-600 dark:text-gray-300 border-b border-gray-200 dark:border-gray-600">
                      <FileText size={14} className="inline mr-2" />
                      Posts
                    </div>
                    {results.posts.map((post) => (
                      <button
                        key={post._id}
                        onClick={() => handleSelectPost(post)}
                        className="w-full px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 text-left border-b border-gray-100 dark:border-gray-700 transition"
                      >
                        <div className="font-medium text-sm dark:text-white line-clamp-1">
                          {post.title}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                          {post.excerpt}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          by {post.author} • {post.likes} likes
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
