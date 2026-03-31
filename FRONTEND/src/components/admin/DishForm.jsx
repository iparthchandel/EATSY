import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api } from '../../lib/api';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

const DishForm = ({ initialData = null }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(initialData?.image || '');

  // Get restaurants for dropdown
  const { data: restaurants = [] } = useQuery({
    queryKey: ['restaurants'],
    queryFn: async () => {
      const response = await api.get('/restaurants');
      return response.data;
    }
  });

  // Extract the correct restaurant ID from initialData
  const getInitialRestaurantId = () => {
    if (!initialData) return '';
    
    // Check all possible ways the restaurant ID could be stored
    if (initialData.restaurantId) {
      return initialData.restaurantId;
    }
    
    if (typeof initialData.restaurant === 'string') {
      return initialData.restaurant;
    }
    
    if (initialData.restaurant && initialData.restaurant._id) {
      return initialData.restaurant._id;
    }
    
    if (initialData.restaurant && initialData.restaurant.id) {
      return initialData.restaurant.id;
    }
    
    return '';
  };

  // React Hook Form setup
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm({
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
      price: initialData?.price || '',
      restaurant: getInitialRestaurantId(),
      category: initialData?.category || 'Main Course',
      image: '',
      featured: initialData?.featured || false,
    }
  });

  // Log the selected restaurant for debugging
  const selectedRestaurant = watch('restaurant');
  useEffect(() => {
    if (selectedRestaurant) {
      console.log("Selected restaurant ID:", selectedRestaurant);
      const restaurantObj = restaurants.find(r => 
        (r._id && r._id === selectedRestaurant) || 
        (r.id && r.id === selectedRestaurant)
      );
      console.log("Selected restaurant:", restaurantObj?.name || 'Not found');
    }
  }, [selectedRestaurant, restaurants]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      // Convert FormData for file uploads if needed
      const useFormData = data.image && data.image.length > 0;
      
      let payload;
      let headers = {};
      
      if (useFormData) {
        // Use FormData for file uploads
        payload = new FormData();
        
        Object.keys(data).forEach(key => {
          if (key !== 'image' && data[key] !== undefined) {
            payload.append(key, data[key]);
          }
        });
        
        if (data.image[0]) {
          payload.append('image', data.image[0]);
        }
        
        headers = { 'Content-Type': 'multipart/form-data' };
      } else {
        // Use JSON for regular updates
        payload = {
          ...data,
          // Explicitly set both restaurant and restaurantId to ensure compatibility
          restaurant: data.restaurant,
          restaurantId: data.restaurant
        };
        
        if (initialData?.image) {
          payload.image = initialData.image;
        }
      }
      
      console.log("Submitting dish data:", useFormData ? "[FormData]" : payload);
      
      let response;
      if (initialData?._id) {
        response = await api.put(`/dishes/${initialData._id}`, payload, { headers });
        toast.success('Dish updated successfully');
      } else {
        response = await api.post('/dishes', payload, { headers });
        toast.success('Dish created successfully');
      }
      
      console.log("API response:", response.data);
      navigate('/admin/dishes');
    } catch (error) {
      console.error('Error saving dish:', error);
      const errorMessage = error.response?.data?.message || 'Failed to save dish';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle image preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-2">Name</label>
          <input
            type="text"
            className="input"
            {...register('name', { required: 'Name is required' })}
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>
        
        {/* Restaurant - This is the critical part */}
        <div>
          <label className="block text-sm font-medium mb-2">Restaurant</label>
          <select 
            className="input" 
            {...register('restaurant', { required: 'Restaurant is required' })}
          >
            <option value="">Select a restaurant</option>
            {restaurants.map((restaurant) => (
              <option 
                key={restaurant._id || restaurant.id} 
                value={restaurant._id || restaurant.id}
              >
                {restaurant.name}
              </option>
            ))}
          </select>
          {errors.restaurant && <p className="text-red-500 text-sm mt-1">{errors.restaurant.message}</p>}
        </div>
        
        {/* Price */}
        <div>
          <label className="block text-sm font-medium mb-2">Price</label>
          <input
            type="number"
            step="0.01"
            className="input"
            {...register('price', { 
              required: 'Price is required',
              min: { value: 0, message: 'Price must be positive' }
            })}
          />
          {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
        </div>
        
        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-2">Category</label>
          <select 
            className="input"
            {...register('category', { required: 'Category is required' })}
          >
            <option value="">Select a category</option>
            <option value="Appetizer">Appetizer</option>
            <option value="Main Course">Main Course</option>
            <option value="Dessert">Dessert</option>
            <option value="Beverage">Beverage</option>
          </select>
          {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>}
        </div>
        
        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            className="input min-h-[100px]"
            {...register('description')}
          ></textarea>
        </div>
        
        {/* Featured */}
        <div>
          <label className="flex items-center space-x-2">
            <input type="checkbox" className="checkbox" {...register('featured')} />
            <span>Featured Dish</span>
          </label>
        </div>
      </div>
      
      {/* Image Upload */}
      <div>
        <label className="block text-sm font-medium mb-2">Image</label>
        <input
          type="file"
          accept="image/*"
          className="input"
          {...register('image')}
          onChange={handleImageChange}
        />
        {imagePreview && (
          <div className="mt-2">
            <img src={imagePreview} alt="Preview" className="h-32 w-32 object-cover rounded-md" />
          </div>
        )}
      </div>
      
      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        <button 
          type="button" 
          className="btn btn-outline"
          onClick={() => navigate('/admin/dishes')}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : initialData ? 'Update Dish' : 'Create Dish'}
        </button>
      </div>
    </form>
  );
};

export default DishForm;
