import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { toast } from 'sonner';
import { Plus, Edit, Trash, Star, MapPin } from 'lucide-react';

const RestaurantsManage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentRestaurant, setCurrentRestaurant] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    cuisine: '',
    image: '',
    priceLevel: '$$',
    deliveryTime: '30-45 min',
    address: '',
    description: '',
    rating: 4.5,
    featured: false,
  });
  
  // Get all restaurants
  const { data: restaurants, isLoading, error } = useQuery({
    queryKey: ['allRestaurants'],
    queryFn: async () => {
      try {
        const response = await api.get('/restaurants');
        return response.data;
      } catch (error) {
        console.error('Error fetching restaurants:', error);
        throw error;
      }
    },
    retry: 1
  });
  
  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (newRestaurant) => {
      const response = await api.post('/restaurants', newRestaurant);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRestaurants'] });
      toast.success('Restaurant created successfully');
      closeModal();
    },
    onError: (error) => {
      console.error('Create error details:', error);
      toast.error(`Failed to create restaurant: ${error.response?.data?.message || error.message}`);
    }
  });
  
  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/restaurants/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRestaurants'] });
      toast.success('Restaurant updated successfully');
      closeModal();
    },
    onError: (error) => {
      console.error('Update error details:', error);
      toast.error(`Failed to update restaurant: ${error.response?.data?.message || error.message}`);
    }
  });
  
  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/restaurants/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRestaurants'] });
      toast.success('Restaurant deleted successfully');
    },
    onError: (error) => {
      console.error('Delete error details:', error);
      toast.error(`Failed to delete restaurant: ${error.response?.data?.message || error.message}`);
    }
  });
  
  const openCreateModal = () => {
    setFormData({
      name: '',
      cuisine: '',
      image: '',
      priceLevel: '$$',
      deliveryTime: '30-45 min',
      address: '',
      description: '',
      rating: 4.5,
      featured: false,
    });
    setIsEditMode(false);
    setIsModalOpen(true);
  };
  
  const openEditModal = (restaurant) => {
    setCurrentRestaurant(restaurant);
    setFormData({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      image: restaurant.image,
      priceLevel: restaurant.priceLevel,
      deliveryTime: restaurant.deliveryTime,
      address: restaurant.address,
      description: restaurant.description,
      rating: restaurant.rating,
      featured: restaurant.featured,
    });
    setIsEditMode(true);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentRestaurant(null);
  };
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name || !formData.cuisine || !formData.image) {
      toast.error('Please fill all required fields');
      return;
    }
    
    const restaurantData = {
      ...formData,
      rating: parseFloat(formData.rating)
    };
    
    if (isEditMode && currentRestaurant) {
      updateMutation.mutate({ id: currentRestaurant._id, data: restaurantData });
    } else {
      createMutation.mutate(restaurantData);
    }
  };
  
  // Update the confirmDelete function to include better error handling
  const confirmDelete = (restaurant) => {
    if (window.confirm(`Are you sure you want to delete "${restaurant.name}"? This will also delete ALL dishes associated with this restaurant and cannot be undone.`)) {
      try {
        deleteMutation.mutate(restaurant._id);
      } catch (error) {
        console.error('Delete error details:', error);
        toast.error('Failed to delete restaurant. Please try again.');
      }
    }
  };
  
  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Manage Restaurants</h1>
        <div className="glass rounded-lg p-6 text-center text-red-500">
          <p>Error loading restaurants: {error.message}</p>
          <button 
            onClick={() => queryClient.invalidateQueries({ queryKey: ['allRestaurants'] })}
            className="mt-4 btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manage Restaurants</h1>
        
        <button 
          className="btn-primary flex items-center space-x-2"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          <span>Add Restaurant</span>
        </button>
      </div>
      
      {isLoading ? (
        <div className="glass rounded-lg p-6 text-center">
          Loading...
        </div>
      ) : restaurants?.length > 0 ? (
        <div className="glass rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-muted">
                  <th className="py-3 px-4 text-left text-sm font-semibold">Image</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Name</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Cuisine</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Rating</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Featured</th>
                  <th className="py-3 px-4 text-right text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map(restaurant => (
                  <tr key={restaurant._id} className="border-b border-border">
                    <td className="py-3 px-4">
                      <div className="w-12 h-12 rounded-md overflow-hidden">
                        <img 
                          src={restaurant.image} 
                          alt={restaurant.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">{restaurant.name}</td>
                    <td className="py-3 px-4">{restaurant.cuisine}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <Star size={16} className="text-eatsy-accent mr-1" />
                        {restaurant.rating}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className={`w-3 h-3 rounded-full ${restaurant.featured ? 'bg-green-500' : 'bg-muted'}`}></div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button 
                          className="p-2 rounded-md hover:bg-muted transition-colors"
                          onClick={() => openEditModal(restaurant)}
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          className="p-2 rounded-md hover:bg-muted transition-colors text-destructive"
                          onClick={() => confirmDelete(restaurant)}
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass rounded-lg p-6 text-center">
          <p className="mb-4">No restaurants added yet.</p>
          <button 
            className="btn-primary flex items-center space-x-2 mx-auto"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            <span>Add Your First Restaurant</span>
          </button>
        </div>
      )}
      
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-semibold">
                {isEditMode ? `Edit ${currentRestaurant.name}` : 'Add New Restaurant'}
              </h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                      placeholder="Restaurant name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Cuisine</label>
                    <input
                      type="text"
                      name="cuisine"
                      value={formData.cuisine}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                      placeholder="e.g. Italian, Japanese"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Image URL</label>
                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Price Level</label>
                    <select
                      name="priceLevel"
                      value={formData.priceLevel}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                    >
                      <option value="$"> (Budget)</option>
                      <option value="$$"> (Moderate)</option>
                      <option value="$$$"> (Expensive)</option>
                      <option value="$$$$"> (Very Expensive)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Delivery Time</label>
                    <input
                      type="text"
                      name="deliveryTime"
                      value={formData.deliveryTime}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                      placeholder="e.g. 30-45 min"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Address</label>
                  <div className="flex items-center">
                    <MapPin size={18} className="text-muted-foreground mr-2" />
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                      placeholder="Full restaurant address"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows={3}
                    className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                    placeholder="Restaurant description"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Rating (1-5)</label>
                    <div className="flex items-center">
                      <Star size={18} className="text-eatsy-accent mr-2" />
                      <input
                        type="number"
                        name="rating"
                        min="1"
                        max="5"
                        step="0.1"
                        value={formData.rating}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Featured</label>
                    <div className="flex items-center space-x-2 h-full pt-2">
                      <input
                        type="checkbox"
                        name="featured"
                        checked={formData.featured}
                        onChange={handleChange}
                        className="w-5 h-5 rounded border-input"
                      />
                      <span>Show on homepage</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-input rounded-md hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending 
                    ? 'Saving...' 
                    : isEditMode ? 'Update' : 'Create'
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantsManage;
