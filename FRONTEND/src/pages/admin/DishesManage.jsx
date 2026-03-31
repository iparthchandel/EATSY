import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { toast } from 'sonner';
import { Plus, Edit, Trash } from 'lucide-react';
import DeleteConfirmationModal from '../../components/admin/DeleteConfirmationModal';

const DishesManage = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentDish, setCurrentDish] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [dishToDelete, setDishToDelete] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    image: '',
    restaurantId: '',
    category: 'Main Course',
    featured: false,
  });
  
  // Get all dishes with populated restaurant data
  const { data: dishes, isLoading: dishesLoading, error: dishesError } = useQuery({
    queryKey: ['allDishes'],
    queryFn: async () => {
      try {
        const response = await api.get('/dishes');
        console.log('Fetched dishes:', response.data);
        return response.data;
      } catch (error) {
        console.error('Error fetching dishes:', error);
        throw error;
      }
    },
    retry: 1
  });
  
  // Get all restaurants for the dropdown
  const { data: restaurants, isLoading: restaurantsLoading, error: restaurantsError } = useQuery({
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
    mutationFn: async (newDish) => {
      const response = await api.post('/dishes', newDish);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allDishes'] });
      toast.success('Dish created successfully');
      closeModal();
    },
    onError: (error) => {
      console.error('Create error details:', error);
      toast.error(`Failed to create dish: ${error.response?.data?.message || error.message}`);
    }
  });
  
  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/dishes/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allDishes'] });
      toast.success('Dish updated successfully');
      closeModal();
    },
    onError: (error) => {
      console.error('Update error details:', error);
      toast.error(`Failed to update dish: ${error.response?.data?.message || error.message}`);
    }
  });
  
  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/dishes/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allDishes'] });
      toast.success('Dish deleted successfully');
      setShowDeleteModal(false);
    },
    onError: (error) => {
      console.error('Delete error details:', error);
      toast.error(`Failed to delete dish: ${error.response?.data?.message || error.message}`);
    }
  });
  
  const openCreateModal = () => {
    setFormData({
      name: '',
      price: '',
      description: '',
      image: '',
      restaurantId: restaurants?.[0]?._id || '',
      category: 'Main Course',
      featured: false,
    });
    setIsEditMode(false);
    setIsModalOpen(true);
  };
  
  const openEditModal = (dish) => {
    setCurrentDish(dish);
    setFormData({
      name: dish.name,
      price: dish.price,
      description: dish.description,
      image: dish.image,
      restaurantId: dish.restaurant?._id || dish.restaurantId,
      category: dish.category,
      featured: dish.featured,
    });
    setIsEditMode(true);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentDish(null);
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
    if (!formData.name || !formData.price || !formData.restaurantId) {
      toast.error('Please fill all required fields');
      return;
    }
    
    const dishData = {
      ...formData,
      price: parseFloat(formData.price),
      restaurant: formData.restaurantId, // Match backend model field name
    };
    
    if (isEditMode && currentDish) {
      updateMutation.mutate({ id: currentDish._id, data: dishData });
    } else {
      createMutation.mutate(dishData);
    }
  };
  
  const handleDeleteClick = (dish) => {
    setDishToDelete(dish);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (dishToDelete) {
      deleteMutation.mutate(dishToDelete._id);
      // The modal will be closed in the onSuccess callback
    }
  };
  
  // Enhanced getRestaurantName function to handle all possible cases
  const getRestaurantName = (dish) => {
    if (!dish) return 'Unknown';
    
    // If restaurant is a populated object with name
    if (dish.restaurant && typeof dish.restaurant === 'object' && dish.restaurant.name) {
      return dish.restaurant.name;
    }
    
    // If restaurantId is available and we can find the restaurant
    if (dish.restaurantId) {
      const restaurant = restaurants?.find(r => 
        (r._id && r._id.toString() === dish.restaurantId.toString()) || 
        (r.id && r.id.toString() === dish.restaurantId.toString())
      );
      if (restaurant) return restaurant.name;
    }
    
    // If restaurant is a string ID and we can find the restaurant
    if (dish.restaurant && typeof dish.restaurant === 'string') {
      const restaurant = restaurants?.find(r => 
        (r._id && r._id.toString() === dish.restaurant.toString()) || 
        (r.id && r.id.toString() === dish.restaurant.toString())
      );
      if (restaurant) return restaurant.name;
    }
    
    return 'Unknown Restaurant';
  };
  
  // Error handling
  if (dishesError || restaurantsError) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Manage Dishes</h1>
        <div className="glass rounded-lg p-6 text-center text-red-500">
          <p>Error loading data: {dishesError?.message || restaurantsError?.message}</p>
          <button 
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['allDishes'] });
              queryClient.invalidateQueries({ queryKey: ['allRestaurants'] });
            }}
            className="mt-4 btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }
  
  if (dishesLoading || restaurantsLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Manage Dishes</h1>
        <div className="glass rounded-lg p-6 text-center">
          Loading...
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manage Dishes</h1>
        
        <button 
          className="btn-primary flex items-center space-x-2"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          <span>Add Dish</span>
        </button>
      </div>
      
      {dishes?.length > 0 ? (
        <div className="glass rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-muted">
                  <th className="py-3 px-4 text-left text-sm font-semibold">Image</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Name</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Restaurant</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Category</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Price</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Featured</th>
                  <th className="py-3 px-4 text-right text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dishes.map(dish => (
                  <tr key={dish._id} className="border-b border-border">
                    <td className="py-3 px-4">
                      <div className="w-12 h-12 rounded-md overflow-hidden">
                        <img 
                          src={dish.image} 
                          alt={dish.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">{dish.name}</td>
                    <td className="py-3 px-4">{getRestaurantName(dish)}</td>
                    <td className="py-3 px-4">{dish.category}</td>
                    <td className="py-3 px-4">₹{dish.price.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <div className={`w-3 h-3 rounded-full ${dish.featured ? 'bg-green-500' : 'bg-muted'}`}></div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button 
                          className="p-2 rounded-md hover:bg-muted transition-colors"
                          onClick={() => openEditModal(dish)}
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          className="p-2 rounded-md hover:bg-muted transition-colors text-destructive"
                          onClick={() => handleDeleteClick(dish)}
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
          <p className="mb-4">No dishes added yet.</p>
          <button 
            className="btn-primary flex items-center space-x-2 mx-auto"
            onClick={openCreateModal}
          >
            <Plus size={18} />
            <span>Add Your First Dish</span>
          </button>
        </div>
      )}
      
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="p-6 border-b border-border">
              <h2 className="text-xl font-semibold">
                {isEditMode ? `Edit ${currentDish.name}` : 'Add New Dish'}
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
                      placeholder="Dish name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Price ($)</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                      placeholder="e.g. 12.99"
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
                    <label className="block text-sm font-medium">Restaurant</label>
                    <select
                      name="restaurantId"
                      value={formData.restaurantId}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                    >
                      <option value="">Select a restaurant</option>
                      {restaurants?.map(restaurant => (
                        <option key={restaurant.id} value={restaurant.id}>
                          {restaurant.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Category</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-eatsy-primary transition-all"
                    >
                      <option value="Main Course">Main Course</option>
                      <option value="Appetizer">Appetizer</option>
                      <option value="Dessert">Dessert</option>
                      <option value="Beverage">Beverage</option>
                      <option value="Side">Side</option>
                    </select>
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
                    placeholder="Dish description"
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="featured"
                      id="featured"
                      checked={formData.featured}
                      onChange={handleChange}
                      className="w-5 h-5 rounded border-input"
                    />
                    <label htmlFor="featured" className="text-sm font-medium">
                      Featured (show on homepage)
                    </label>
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
      
      {showDeleteModal && (
        <DeleteConfirmationModal
          title="Delete Dish"
          message="Are you sure you want to delete this dish? This action cannot be undone."
          itemName={dishToDelete?.name}
          isOpen={showDeleteModal}
          isLoading={deleteMutation.isPending}
          onConfirm={confirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
};

export default DishesManage;
