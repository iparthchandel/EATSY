import React from 'react';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { api } from '../lib/api';
import DishCard from '../components/dish/DishCard';
import { Search, ChevronDown, X, Filter, SortAsc, Coffee } from 'lucide-react';

const Dishes = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [sortBy, setSortBy] = useState('popularity');
  const [page, setPage] = useState(1);
  const itemsPerPage = 15;
  
  // Fetch all dishes
  const { data: allDishes, isLoading, error } = useQuery({
    queryKey: ['allDishes'],
    queryFn: async () => {
      try {
        const response = await api.get('/dishes');
        return response.data;
      } catch (error) {
        console.error('Error fetching dishes:', error);
        throw error;
      }
    }
  });
  
  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ['dishCategories'],
    queryFn: async () => {
      try {
        // You might need to create this endpoint in your backend
        const response = await api.get('/dishes/categories');
        return response.data;
      } catch (error) {
        // Fallback to standard categories if endpoint doesn't exist
        return [
          { _id: 'all', name: 'All' },
          { _id: 'main', name: 'Main Course' },
          { _id: 'appetizer', name: 'Appetizers' },
          { _id: 'dessert', name: 'Desserts' },
          { _id: 'drinks', name: 'Drinks' },
          { _id: 'vegan', name: 'Vegan' },
          { _id: 'spicy', name: 'Spicy' }
        ];
      }
    }
  });
  
  // Filter and sort dishes
  const filteredAndSortedDishes = allDishes
    ? allDishes
        .filter(dish => 
          // Search filter
          (dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           dish.description?.toLowerCase().includes(searchQuery.toLowerCase())) &&
          // Category filter
          (activeCategory === 'All' || dish.category === activeCategory) &&
          // Price range filter
          dish.price >= priceRange[0] && dish.price <= priceRange[1]
        )
        .sort((a, b) => {
          // Sorting
          switch (sortBy) {
            case 'price-low':
              return a.price - b.price;
            case 'price-high':
              return b.price - a.price;
            case 'name':
              return a.name.localeCompare(b.name);
            case 'popularity':
            default:
              // Assume higher rating means more popular
              return (b.rating || 0) - (a.rating || 0);
          }
        })
    : [];
  
  // Pagination
  const totalPages = Math.ceil(filteredAndSortedDishes.length / itemsPerPage);
  const paginatedDishes = filteredAndSortedDishes.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );
  
  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
    setPriceRange([0, 100]);
    setSortBy('popularity');
    setPage(1);
  };
  
  // Handle back to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden bg-gradient-to-r from-eatsy-primary/80 to-eatsy-accent/80">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2940')] bg-cover bg-center mix-blend-overlay opacity-30"></div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="container mx-auto px-4 text-center relative z-10"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white drop-shadow-lg">
            Explore Our Menu
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
            Discover a world of flavors with our carefully curated selection of dishes
          </p>
          
          <div className="relative w-full max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Search for dishes..."
              className="w-full py-3 px-6 pr-12 rounded-full bg-white/90 focus:outline-none focus:ring-2 focus:ring-eatsy-primary shadow-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute right-5 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
          </div>
        </motion.div>
        
        {/* Decorative Elements */}
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-eatsy-primary/30 rounded-full blur-3xl"></div>
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-eatsy-accent/20 rounded-full blur-3xl"></div>
      </section>
      
      <div className="container mx-auto px-4 py-12">
        {/* Mobile Filters Toggle */}
        <div className="md:hidden mb-6 flex justify-between items-center">
          <h2 className="text-xl font-bold">All Dishes</h2>
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="btn-outline flex items-center gap-2 px-4 py-2"
          >
            <Filter size={18} />
            Filters
          </button>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <motion.aside 
            className={`md:w-1/4 glass rounded-xl p-6 ${showMobileFilters ? 'block' : 'hidden'} md:block sticky top-24 max-h-[calc(100vh-120px)] overflow-auto`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Filters</h3>
              <button 
                onClick={resetFilters}
                className="text-sm text-eatsy-primary hover:underline"
              >
                Reset All
              </button>
            </div>
            
            {/* Categories */}
            <div className="mb-8">
              <h4 className="font-medium mb-3">Categories</h4>
              <div className="space-y-2">
                {categories ? (
                  categories.map(category => (
                    <button
                      key={category._id}
                      onClick={() => setActiveCategory(category.name)}
                      className={`block w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        activeCategory === category.name 
                          ? 'bg-eatsy-primary/10 text-eatsy-primary font-medium' 
                          : 'hover:bg-muted'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))
                ) : (
                  <div className="animate-pulse">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-9 bg-gray-200 rounded-lg mb-2"></div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* Price Range */}
            <div className="mb-8">
              <h4 className="font-medium mb-3">Price Range</h4>
              <div className="px-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-eatsy-primary"
                />
                <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
              </div>
            </div>
            
            {/* Sort By */}
            <div>
              <h4 className="font-medium mb-3">Sort By</h4>
              <div className="space-y-2">
                {[
                  { id: 'popularity', label: 'Most Popular' },
                  { id: 'price-low', label: 'Price: Low to High' },
                  { id: 'price-high', label: 'Price: High to Low' },
                  { id: 'name', label: 'Name (A-Z)' }
                ].map(option => (
                  <button
                    key={option.id}
                    onClick={() => setSortBy(option.id)}
                    className={`block w-full text-left px-3 py-2 rounded-lg transition-colors ${
                      sortBy === option.id 
                        ? 'bg-eatsy-primary/10 text-eatsy-primary font-medium' 
                        : 'hover:bg-muted'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Mobile Close Button */}
            <div className="md:hidden mt-8">
              <button
                onClick={() => setShowMobileFilters(false)}
                className="btn-primary w-full"
              >
                Apply Filters
              </button>
            </div>
          </motion.aside>
          
          {/* Main Content */}
          <div className="md:w-3/4">
            {/* Results Header */}
            <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  {searchQuery ? `Results for "${searchQuery}"` : 'All Dishes'}
                </h2>
                <p className="text-muted-foreground">
                  {filteredAndSortedDishes.length} dishes found
                </p>
              </div>
              
              {/* Desktop Sort Dropdown */}
              <div className="hidden md:block relative">
                <div className="flex items-center gap-2 p-2 glass rounded-lg">
                  <SortAsc size={18} />
                  <span>Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent border-none focus:outline-none cursor-pointer"
                  >
                    <option value="popularity">Most Popular</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Name (A-Z)</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Active Filters */}
            {(activeCategory !== 'All' || priceRange[0] > 0 || priceRange[1] < 100 || searchQuery) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {searchQuery && (
                  <div className="bg-eatsy-primary/10 text-eatsy-primary px-3 py-1 rounded-full text-sm flex items-center">
                    Search: {searchQuery}
                    <button onClick={() => setSearchQuery('')} className="ml-2">
                      <X size={14} />
                    </button>
                  </div>
                )}
                
                {activeCategory !== 'All' && (
                  <div className="bg-eatsy-primary/10 text-eatsy-primary px-3 py-1 rounded-full text-sm flex items-center">
                    Category: {activeCategory}
                    <button onClick={() => setActiveCategory('All')} className="ml-2">
                      <X size={14} />
                    </button>
                  </div>
                )}
                
                {(priceRange[0] > 0 || priceRange[1] < 100) && (
                  <div className="bg-eatsy-primary/10 text-eatsy-primary px-3 py-1 rounded-full text-sm flex items-center">
                    Price: ${priceRange[0]} - ${priceRange[1]}
                    <button onClick={() => setPriceRange([0, 100])} className="ml-2">
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}
            
            {/* Dish Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(9)].map((_, index) => (
                  <div key={`skeleton-${index}`} className="glass rounded-xl overflow-hidden animate-pulse">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                      <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="glass p-8 rounded-xl text-center">
                <h3 className="text-xl font-semibold text-red-500 mb-4">Error Loading Dishes</h3>
                <p className="mb-4">Unable to load dishes at this time.</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="btn-primary"
                >
                  Try Again
                </button>
              </div>
            ) : paginatedDishes.length > 0 ? (
              <motion.div 
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {paginatedDishes.map((dish, index) => (
                  <motion.div
                    key={dish._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                  >
                    <DishCard dish={dish} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="glass p-8 rounded-xl text-center">
                <Coffee size={48} className="mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No Dishes Found</h3>
                <p className="text-muted-foreground mb-6">
                  We couldn't find any dishes matching your filters.
                </p>
                <button 
                  onClick={resetFilters}
                  className="btn-primary"
                >
                  Reset Filters
                </button>
              </div>
            )}
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <nav className="glass rounded-lg inline-flex">
                  <button
                    onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-l-lg hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                    .map((p, i, arr) => (
                      <React.Fragment key={p}>
                        {i > 0 && arr[i - 1] !== p - 1 && (
                          <span className="px-4 py-2 text-muted-foreground">...</span>
                        )}
                        <button
                          onClick={() => setPage(p)}
                          className={`px-4 py-2 ${
                            page === p
                              ? 'bg-eatsy-primary text-white'
                              : 'hover:bg-muted'
                          }`}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    ))}
                  
                  <button
                    onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded-r-lg hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
            
            {/* Back to top button */}
            {paginatedDishes.length > 6 && (
              <div className="mt-8 text-center">
                <button
                  onClick={scrollToTop}
                  className="inline-flex items-center gap-2 text-eatsy-primary hover:underline"
                >
                  Back to top
                  <ChevronDown className="rotate-180" size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dishes;
