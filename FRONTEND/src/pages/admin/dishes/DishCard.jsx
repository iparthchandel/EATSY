import React from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../../lib/utils';

const DishCard = ({ dish, onDelete, restaurants = [] }) => {
  // Helper to find restaurant name from ID
  const getRestaurantName = () => {
    if (!dish) return 'Unknown';
    
    // Handle the case where restaurant is directly an ObjectId string
    if (dish.restaurant && typeof dish.restaurant === 'string') {
      const restaurant = restaurants.find(r => r._id === dish.restaurant);
      if (restaurant) return restaurant.name;
    }
    
    // Handle the case where restaurant is an ObjectId in MongoDB format
    if (dish.restaurant && dish.restaurant.$oid) {
      const restaurantId = dish.restaurant.$oid;
      const restaurant = restaurants.find(r => r._id === restaurantId);
      if (restaurant) return restaurant.name;
    }
    
    // Handle the case where restaurant is a populated object
    if (dish.restaurant && dish.restaurant.name) {
      return dish.restaurant.name;
    }
    
    // Handle the restaurantId field case
    if (dish.restaurantId) {
      const restaurant = restaurants.find(r => r._id === dish.restaurantId);
      if (restaurant) return restaurant.name;
    }
    
    return 'Unknown';
  };

  return (
    <div className="glass p-4 rounded-lg">
      <div className="aspect-square rounded-md overflow-hidden mb-3">
        <img 
          src={dish.image || '/placeholder-food.jpg'} 
          alt={dish.name} 
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/placeholder-food.jpg';
          }}
        />
      </div>
      
      <h3 className="font-semibold text-lg mb-1">{dish.name}</h3>
      <p className="text-sm text-muted-foreground mb-2">
        {getRestaurantName()}
      </p>
      
      <div className="flex justify-between items-center mb-3">
        <span className="font-bold text-primary">
          {formatCurrency(dish.price)}
        </span>
        <span className="text-sm bg-secondary/20 px-2 py-1 rounded">
          {dish.category}
        </span>
      </div>
      
      <div className="flex justify-between mt-3">
        <Link to={`/admin/dishes/edit/${dish._id || dish.id}`} className="text-blue-500 hover:text-blue-700">
          <Edit size={18} />
        </Link>
        <button 
          onClick={() => onDelete(dish._id || dish.id)} 
          className="text-red-500 hover:text-red-700"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default DishCard;
