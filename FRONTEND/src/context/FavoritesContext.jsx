import React, { createContext, useContext, useState, useEffect } from 'react';
import { favoritesAPI } from '../lib/api';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext();

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  // Load favorites when user logs in
  useEffect(() => {
    if (currentUser) {
      loadFavorites();
    } else {
      setFavorites([]);
      setFavoriteIds(new Set());
    }
  }, [currentUser]);

  const loadFavorites = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const response = await favoritesAPI.getUserFavorites();
      const favs = response.favorites || [];
      setFavorites(favs);
      
      // Create a set of dish IDs for quick lookup
      const ids = new Set(favs.map(fav => fav.dish?._id).filter(Boolean));
      setFavoriteIds(ids);
    } catch (error) {
      console.error('Load favorites error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (dishId, restaurantId) => {
    if (!currentUser) {
      toast.error('Please login to save favorites');
      return;
    }

    try {
      const response = await favoritesAPI.toggleFavorite(dishId, restaurantId);
      
      if (response.isFavorited) {
        // Added to favorites
        setFavoriteIds(prev => new Set([...prev, dishId]));
        if (response.favorite) {
          setFavorites(prev => [response.favorite, ...prev]);
        }
        toast.success('Added to favorites');
      } else {
        // Removed from favorites
        setFavoriteIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(dishId);
          return newSet;
        });
        setFavorites(prev => prev.filter(fav => fav.dish?._id !== dishId));
        toast.success('Removed from favorites');
      }
    } catch (error) {
      console.error('Toggle favorite error:', error);
      toast.error(error.message || 'Failed to update favorites');
    }
  };

  const isFavorited = (dishId) => {
    return favoriteIds.has(dishId);
  };

  const removeFavorite = async (dishId) => {
    if (!currentUser) return;

    try {
      await favoritesAPI.removeFavorite(dishId);
      
      setFavoriteIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(dishId);
        return newSet;
      });
      setFavorites(prev => prev.filter(fav => fav.dish?._id !== dishId));
      toast.success('Removed from favorites');
    } catch (error) {
      console.error('Remove favorite error:', error);
      toast.error('Failed to remove from favorites');
    }
  };

  const value = {
    favorites,
    favoriteIds,
    loading,
    toggleFavorite,
    isFavorited,
    removeFavorite,
    loadFavorites
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export default FavoritesContext;
