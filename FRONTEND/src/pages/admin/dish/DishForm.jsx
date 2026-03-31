import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Select, MenuItem, FormControl, InputLabel, FormHelperText } from '@mui/material';
import api from '../../../api';
import { toast } from 'react-toastify';

const DishForm = ({ initialData }) => {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await api.get('/restaurants');
        setRestaurants(res.data);
      } catch (error) {
        console.error('Error fetching restaurants:', error);
      }
    };

    fetchRestaurants();
  }, []);

  // Function to extract restaurant ID from initialData
  const extractRestaurantId = (dishData) => {
    if (!dishData) return '';
    
    // Case 1: restaurantId field exists
    if (dishData.restaurantId) return dishData.restaurantId;
    
    // Case 2: restaurant is a string ID
    if (dishData.restaurant && typeof dishData.restaurant === 'string') {
      return dishData.restaurant;
    }
    
    // Case 3: restaurant is an object with $oid (MongoDB format)
    if (dishData.restaurant && dishData.restaurant.$oid) {
      return dishData.restaurant.$oid;
    }
    
    // Case 4: restaurant is a populated object with _id
    if (dishData.restaurant && dishData.restaurant._id) {
      return dishData.restaurant._id;
    }
    
    return '';
  };

  const formik = useFormik({
    initialValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
      price: initialData?.price || '',
      restaurant: extractRestaurantId(initialData) || '',
      // Add other fields as needed
      category: initialData?.category || '',
      image: initialData?.image || '',
      featured: initialData?.featured || false,
    },
    validationSchema: Yup.object({
      name: Yup.string().required('Name is required'),
      description: Yup.string().required('Description is required'),
      price: Yup.number().required('Price is required').positive('Price must be positive'),
      restaurant: Yup.string().required('Restaurant is required'),
      category: Yup.string().required('Category is required'),
    }),
    onSubmit: async (values) => {
      try {
        const dishData = {
          ...values,
          // Save restaurant as a direct reference to match your MongoDB schema
          restaurant: values.restaurant,
          // Remove restaurantId to avoid confusion
          restaurantId: undefined 
        };
        
        // If editing existing dish
        if (initialData?._id) {
          const res = await api.put(`/dishes/${initialData._id}`, dishData);
          toast.success('Dish updated successfully');
        } else {
          // Creating new dish
          const res = await api.post('/dishes', dishData);
          toast.success('Dish created successfully');
        }
        
        navigate('/admin/dishes');
      } catch (error) {
        console.error('Error saving dish:', error);
        toast.error('Failed to save dish');
      }
    },
  });

  // Log the selected restaurant for debugging
  useEffect(() => {
    if (formik.values.restaurant) {
      const selectedRestaurant = restaurants.find(r => r._id === formik.values.restaurant);
      console.log('Selected restaurant:', selectedRestaurant?.name || 'Not found');
    }
  }, [formik.values.restaurant, restaurants]);

  return (
    <form onSubmit={formik.handleSubmit}>
      <TextField
        fullWidth
        margin="normal"
        id="name"
        name="name"
        label="Name"
        value={formik.values.name}
        onChange={formik.handleChange}
        error={formik.touched.name && Boolean(formik.errors.name)}
        helperText={formik.touched.name && formik.errors.name}
      />
      <TextField
        fullWidth
        margin="normal"
        id="description"
        name="description"
        label="Description"
        multiline
        rows={4}
        value={formik.values.description}
        onChange={formik.handleChange}
        error={formik.touched.description && Boolean(formik.errors.description)}
        helperText={formik.touched.description && formik.errors.description}
      />
      <TextField
        fullWidth
        margin="normal"
        id="price"
        name="price"
        label="Price"
        type="number"
        value={formik.values.price}
        onChange={formik.handleChange}
        error={formik.touched.price && Boolean(formik.errors.price)}
        helperText={formik.touched.price && formik.errors.price}
      />
      <FormControl fullWidth margin="normal">
        <InputLabel id="restaurant-label">Restaurant</InputLabel>
        <Select
          labelId="restaurant-label"
          id="restaurant"
          name="restaurant"
          value={formik.values.restaurant}
          onChange={formik.handleChange}
          error={formik.touched.restaurant && Boolean(formik.errors.restaurant)}
        >
          {restaurants.map((restaurant) => (
            <MenuItem key={restaurant._id} value={restaurant._id}>
              {restaurant.name}
            </MenuItem>
          ))}
        </Select>
        {formik.touched.restaurant && formik.errors.restaurant && (
          <FormHelperText error>{formik.errors.restaurant}</FormHelperText>
        )}
      </FormControl>
      <FormControl fullWidth margin="normal">
        <InputLabel id="category-label">Category</InputLabel>
        <Select
          labelId="category-label"
          id="category"
          name="category"
          value={formik.values.category}
          onChange={formik.handleChange}
          error={formik.touched.category && Boolean(formik.errors.category)}
        >
          <MenuItem value="Appetizer">Appetizer</MenuItem>
          <MenuItem value="Main Course">Main Course</MenuItem>
          <MenuItem value="Dessert">Dessert</MenuItem>
          <MenuItem value="Beverage">Beverage</MenuItem>
          <MenuItem value="Sides">Sides</MenuItem>
        </Select>
        {formik.touched.category && formik.errors.category && (
          <FormHelperText error>{formik.errors.category}</FormHelperText>
        )}
      </FormControl>
      <TextField
        fullWidth
        margin="normal"
        id="image"
        name="image"
        label="Image URL"
        value={formik.values.image}
        onChange={formik.handleChange}
        error={formik.touched.image && Boolean(formik.errors.image)}
        helperText={formik.touched.image && formik.errors.image}
      />
      <Button color="primary" variant="contained" fullWidth type="submit" sx={{ mt: 2 }}>
        {initialData ? 'Update Dish' : 'Create Dish'}
      </Button>
    </form>
  );
};

export default DishForm;