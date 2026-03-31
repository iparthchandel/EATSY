import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../../lib/api';
import { Plus, Search, Trash2, Edit } from 'lucide-react';
import { toast } from 'react-hot-toast';
import DeleteConfirmationModal from '../../../components/admin/DeleteConfirmationModal';

const RestaurantList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [restaurantToDelete, setRestaurantToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const queryClient = useQueryClient();
  
  // Fetch restaurants
  const { data: restaurants, isLoading, isError } = useQuery(['restaurants'], () =>
    api.get('/restaurants').then((res) => res.data)
  );

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/restaurants/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['restaurants']);
      // Also invalidate dishes as they might reference this restaurant
      queryClient.invalidateQueries(['dishes']);
      toast.success('Restaurant deleted successfully');
      setShowDeleteModal(false);
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete restaurant');
      setShowDeleteModal(false);
    }
  });

  // Handle delete click
  const handleDeleteClick = (restaurant) => {
    setRestaurantToDelete(restaurant);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const confirmDelete = () => {
    if (restaurantToDelete?._id) {
      deleteMutation.mutate(restaurantToDelete._id);
    }
  };

  // Filter restaurants based on search term
  const filteredRestaurants = restaurants?.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Restaurants</h1>
        <Link to="/admin/restaurants/new" className="btn btn-primary">
          <Plus size={16} className="mr-2" />
          Add Restaurant
        </Link>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="Search restaurants..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input input-bordered w-full"
        />
        <Search size={16} className="absolute right-3 top-3 text-gray-400" />
      </div>

      {/* Restaurant Table */}
      <div className="glass rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="py-3 px-4 text-left">Name</th>
                <th className="py-3 px-4 text-left">Location</th>
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRestaurants.map((restaurant) => (
                <tr key={restaurant._id} className="border-b border-border">
                  <td className="py-3 px-4">{restaurant.name}</td>
                  <td className="py-3 px-4">{restaurant.location}</td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <Link to={`/admin/restaurants/edit/${restaurant._id}`} className="text-blue-500 hover:text-blue-700">
                        <Edit size={16} />
                      </Link>
                      <button 
                        onClick={() => handleDeleteClick(restaurant)} 
                        className="text-red-500 hover:text-red-700"
                        disabled={deleteMutation.isLoading}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {isLoading && (
                <tr>
                  <td colSpan="3" className="py-3 px-4 text-center">
                    Loading...
                  </td>
                </tr>
              )}
              {isError && (
                <tr>
                  <td colSpan="3" className="py-3 px-4 text-center text-red-500">
                    Failed to load restaurants
                  </td>
                </tr>
              )}
              {filteredRestaurants?.length === 0 && !isLoading && (
                <tr>
                  <td colSpan="3" className="py-3 px-4 text-center">
                    No restaurants found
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
          title="Delete Restaurant"
          message={`Are you sure you want to delete "${restaurantToDelete?.name}"? This will also remove all associated dishes and cannot be undone.`}
          isOpen={showDeleteModal}
          isLoading={deleteMutation.isLoading}
          onConfirm={confirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
};

export default RestaurantList;