import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import { Plus, Search, Trash2, Edit } from 'lucide-react';
import { toast } from 'react-hot-toast';
import DeleteConfirmationModal from '../../../components/admin/DeleteConfirmationModal';

const DishList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dishToDelete, setDishToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const queryClient = useQueryClient();
  
  // Fetch restaurants for mapping
  const { data: restaurants = [] } = useQuery({
    queryKey: ['restaurants'],
    queryFn: async () => {
      try {
        const response = await api.get('/restaurants');
        return response.data;
      } catch (error) {
        console.error('Error fetching restaurants:', error);
        return [];
      }
    }
  });

  // Create a restaurant map for quick lookups
  const restaurantMap = {};
  restaurants.forEach(restaurant => {
    if (restaurant._id) restaurantMap[restaurant._id] = restaurant;
    if (restaurant.id) restaurantMap[restaurant.id] = restaurant;
  });
  
  // Fetch dishes
  const { data: dishes = [], isLoading, error } = useQuery({
    queryKey: ['dishes'],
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

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/dishes/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['dishes']);
      toast.success('Dish deleted successfully');
      setShowDeleteModal(false);
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete dish');
      setShowDeleteModal(false);
    }
  });

  // Handle delete click
  const handleDeleteClick = (dish) => {
    setDishToDelete(dish);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const confirmDelete = () => {
    if (dishToDelete?._id) {
      deleteMutation.mutate(dishToDelete._id);
    }
  };

  // Filter dishes based on search term
  const filteredDishes = dishes.filter(dish => 
    dish.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getRestaurantName(dish)?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper function to get restaurant name
  function getRestaurantName(dish) {
    if (!dish) return 'Unknown';
    
    // If restaurant is a populated object with name
    if (dish.restaurant && typeof dish.restaurant === 'object' && dish.restaurant.name) {
      return dish.restaurant.name;
    }
    
    // If restaurant is a string ID and we have it in our map
    if (dish.restaurantId && restaurantMap[dish.restaurantId]) {
      return restaurantMap[dish.restaurantId].name;
    }
    
    // If restaurant is a string ID and we have it in our map
    if (dish.restaurant && typeof dish.restaurant === 'string') {
      if (restaurantMap[dish.restaurant]) {
        return restaurantMap[dish.restaurant].name;
      }
      
      // Try to match by name
      const matchedRestaurant = restaurants.find(r => 
        r.name.toLowerCase() === dish.restaurant.toLowerCase()
      );
      if (matchedRestaurant) {
        return matchedRestaurant.name;
      }
      
      // Return the raw string as a last resort
      return dish.restaurant;
    }
    
    return 'Unknown';
  }

  if (isLoading) {
    return <div className="p-6">Loading dishes...</div>;
  }

  if (error) {
    return <div className="p-6">Error loading dishes: {error.message}</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dishes</h1>
        <Link to="/admin/dishes/new" className="btn btn-primary">
          <Plus size={16} className="mr-2" />
          Add Dish
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search dishes..."
          className="pl-10 input w-full md:max-w-xs"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Dish Table */}
      <div className="glass rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left py-3 px-4">Image</th>
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Restaurant</th>
                <th className="text-left py-3 px-4">Category</th>
                <th className="text-left py-3 px-4">Price</th>
                <th className="text-left py-3 px-4">Featured</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map((dish) => (
                <tr key={dish._id} className="border-b border-border">
                  <td className="py-3 px-4">
                    <img 
                      src={dish.image || '/placeholder-food.jpg'} 
                      alt={dish.name} 
                      className="w-12 h-12 object-cover rounded-md"
                      onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = '/placeholder-food.jpg';
                      }}
                    />
                  </td>
                  <td className="py-3 px-4">{dish.name}</td>
                  <td className="py-3 px-4">
                    {getRestaurantName(dish)}
                  </td>
                  <td className="py-3 px-4">{dish.category || 'N/A'}</td>
                  <td className="py-3 px-4">₹{parseFloat(dish.price).toFixed(2)}</td>
                  <td className="py-3 px-4">
                    {dish.featured ? (
                      <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
                    ) : (
                      <span className="w-3 h-3 rounded-full bg-gray-300 inline-block"></span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <Link to={`/admin/dishes/edit/${dish._id}`} className="text-blue-500 hover:text-blue-700">
                        <Edit size={16} />
                      </Link>
                      <button 
                        onClick={() => handleDeleteClick(dish)} 
                        className="text-red-500 hover:text-red-700"
                        disabled={deleteMutation.isLoading}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDishes.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center">
                    No dishes found {searchTerm ? 'matching your search' : ''}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <DeleteConfirmationModal
          title="Delete Dish"
          message={`Are you sure you want to delete "${dishToDelete?.name}"? This action cannot be undone.`}
          isOpen={showDeleteModal}
          isLoading={deleteMutation.isLoading}
          onConfirm={confirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
};

export default DishList;