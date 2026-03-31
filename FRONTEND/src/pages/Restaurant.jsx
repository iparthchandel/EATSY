import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { ChevronLeft, Clock, MapPin, Star } from 'lucide-react';
import DishCard from '../components/dish/DishCard';

const Restaurant = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { data: restaurant, isLoading, error } = useQuery({
    queryKey: ['restaurant', id],
    queryFn: async () => {
      try {
        const response = await api.get(`/restaurants/${id}`);
        return response.data;
      } catch (error) {
        console.error('Error fetching restaurant:', error);
        throw error;
      }
    }
  });
  
  const { data: dishes, isLoading: dishesLoading } = useQuery({
    queryKey: ['restaurantDishes', id],
    queryFn: async () => {
      try {
        const response = await api.get(`/dishes?restaurant=${id}`);
        return response.data;
      } catch (error) {
        console.error('Error fetching dishes:', error);
        throw error;
      }
    },
    enabled: !!id
  });
  
  if (isLoading) {
    return (
      <div className="animate-pulse px-6 py-8">
        <div className="h-8 w-32 bg-gray-200 rounded mb-6"></div>
        <div className="h-64 bg-gray-200 rounded-xl mb-8"></div>
        <div className="h-8 w-48 bg-gray-200 rounded mb-6"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
            <div key={`dish-skeleton-${index}`} className="h-60 bg-gray-200 rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }
  
  if (error || !restaurant) {
    return (
      <div className="px-6 py-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 mb-8 hover:text-primary transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Back</span>
        </button>
        <div className="glass rounded-xl p-8 text-center">
          <h2 className="text-xl font-semibold text-red-500 mb-4">Error Loading Restaurant</h2>
          <p className="mb-4">Unable to load restaurant details.</p>
          <button 
            onClick={() => navigate('/restaurants')}
            className="btn-primary"
          >
            Browse Restaurants
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="px-6 py-8 animate-fade-in">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 mb-6 hover:text-primary transition-colors"
      >
        <ChevronLeft size={20} />
        <span>Back</span>
      </button>
      
      <div className="glass rounded-xl overflow-hidden mb-8">
        <div className="h-64 relative">
          <img 
            src={restaurant.image} 
            alt={restaurant.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
            <div className="p-6 text-white">
              <h1 className="text-3xl font-bold mb-2">{restaurant.name}</h1>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <MapPin size={16} />
                  {restaurant.address}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={16} />
                  {restaurant.deliveryTime}
                </span>
                <span className="flex items-center gap-1">
                  <Star size={16} className="text-yellow-400" />
                  {restaurant.rating} ({Math.floor(Math.random() * 200 + 50)} reviews)
                </span>
                <span className="px-2 py-1 bg-primary/20 rounded-full text-primary">
                  {restaurant.cuisine}
                </span>
                <span className="min-order">Minimum order: ₹{restaurant.minOrder}</span>
                <span className="delivery-fee">Delivery fee: ₹{restaurant.deliveryFee}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mb-10">
        <h2 className="text-xl font-bold mb-4">About {restaurant.name}</h2>
        <p className="text-muted-foreground">{restaurant.description}</p>
      </div>
      
      <div>
        <h2 className="text-xl font-bold mb-6">Menu</h2>
        {dishesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, index) => (
              <div key={`dish-loading-${index}`} className="animate-pulse">
                <div className="h-40 bg-gray-200 rounded-xl mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              </div>
            ))}
          </div>
        ) : dishes && dishes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {dishes.map(dish => (
              <DishCard key={dish._id} dish={dish} />
            ))}
          </div>
        ) : (
          <div className="glass rounded-xl p-8 text-center">
            <p>No dishes available for this restaurant.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Restaurant;
