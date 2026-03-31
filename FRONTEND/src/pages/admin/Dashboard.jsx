import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { formatNumber } from '../../lib/utils';
import DashboardCard from '../../components/admin/DashboardCard';
import RestaurantCuisineChart from '../../components/admin/RestaurantCuisineChart';
import { 
  Coffee, 
  Utensils, 
  Tag, 
  Clock,
  Star,
  BookOpen
} from 'lucide-react';
import { useState, useEffect } from 'react';

const Dashboard = () => {
  // Fetch restaurants
  const { data: restaurants = [], isLoading: restaurantsLoading } = useQuery({
    queryKey: ['allRestaurants'],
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

  // Fetch dishes
  const { data: dishes = [], isLoading: dishesLoading } = useQuery({
    queryKey: ['allDishes'],
    queryFn: async () => {
      try {
        const response = await api.get('/dishes');
        return response.data;
      } catch (error) {
        console.error('Error fetching dishes:', error);
        return [];
      }
    }
  });

  // Calculate restaurant statistics
  const [restaurantStats, setRestaurantStats] = useState({
    totalRestaurants: 0,
    activeCuisines: 0,
    avgPrice: 0,
    topRated: 0
  });
  
  // Prepare cuisine data
  const [cuisineData, setCuisineData] = useState([]);
  
  // Create a map to keep track of restaurant names by ID
  const [restaurantNameMap, setRestaurantNameMap] = useState({});
  
  // Create a map to keep track of dish counts for each restaurant
  const [restaurantDishCounts, setRestaurantDishCounts] = useState({});

  useEffect(() => {
    if (restaurants.length > 0) {
      // Create restaurant name map for quick lookups
      const nameMap = {};
      restaurants.forEach(restaurant => {
        if (restaurant._id) nameMap[restaurant._id] = restaurant.name;
        if (restaurant.id) nameMap[restaurant.id] = restaurant.name;
      });
      setRestaurantNameMap(nameMap);
      
      // Get unique cuisines
      const cuisines = new Set(restaurants.map(r => r.cuisine).filter(Boolean));
      
      // Find top rated restaurant
      const topRatedRestaurant = [...restaurants].sort((a, b) => 
        (b.rating || 0) - (a.rating || 0)
      )[0];
      
      // Count dishes per restaurant
      const dishCountMap = {};
      const restaurantMap = {};
      
      // Create a map of restaurant objects by their IDs (both id and _id)
      restaurants.forEach(restaurant => {
        if (restaurant._id) restaurantMap[restaurant._id] = restaurant;
        if (restaurant.id) restaurantMap[restaurant.id] = restaurant;
        
        // Initialize dish count to 0
        dishCountMap[restaurant._id || restaurant.id] = 0;
      });
      
      // Count dishes
      if (dishes.length > 0) {
        dishes.forEach(dish => {
          // Check all possible ways the restaurant might be referenced
          let restaurantId = null;
          
          if (dish.restaurant && typeof dish.restaurant === 'object' && (dish.restaurant._id || dish.restaurant.id)) {
            // If restaurant is already populated as an object
            restaurantId = dish.restaurant._id || dish.restaurant.id;
          } else if (dish.restaurantId) {
            // Direct restaurantId reference
            restaurantId = dish.restaurantId;
          } else if (dish.restaurant && typeof dish.restaurant === 'string') {
            // Restaurant as a string ID
            restaurantId = dish.restaurant;
          }
          
          // If we found a valid restaurant ID and it exists in our map
          if (restaurantId && restaurantMap[restaurantId]) {
            dishCountMap[restaurantId] = (dishCountMap[restaurantId] || 0) + 1;
          } else if (dish.restaurant && typeof dish.restaurant === 'string') {
            // Try to match by name as last resort
            const matchedRestaurant = restaurants.find(r => 
              r.name.toLowerCase() === dish.restaurant.toLowerCase()
            );
            if (matchedRestaurant) {
              const id = matchedRestaurant._id || matchedRestaurant.id;
              dishCountMap[id] = (dishCountMap[id] || 0) + 1;
            }
          }
        });
      }
      
      setRestaurantDishCounts(dishCountMap);
      
      // Calculate average dish price
      const totalPrice = dishes.reduce((sum, dish) => sum + (parseFloat(dish.price) || 0), 0);
      const avgPrice = dishes.length > 0 ? totalPrice / dishes.length : 0;
      
      // Update restaurant stats
      setRestaurantStats({
        totalRestaurants: restaurants.length,
        activeCuisines: cuisines.size,
        avgPrice: avgPrice,
        topRated: topRatedRestaurant?.rating || 0
      });
      
      // Create cuisine chart data - here's the key fix
      const cuisineMap = {};
      restaurants.forEach(restaurant => {
        if (restaurant.cuisine) {
          // Count dishes for this cuisine
          const restaurantId = restaurant._id || restaurant.id;
          const dishesForRestaurant = dishes.filter(dish => {
            // Check all possible ways a dish might reference a restaurant
            return (
              dish.restaurantId === restaurantId ||
              dish.restaurant === restaurantId ||
              (dish.restaurant && dish.restaurant._id === restaurantId) ||
              (dish.restaurant && dish.restaurant.id === restaurantId) ||
              (dish.restaurant && typeof dish.restaurant === 'string' && 
                dish.restaurant.toLowerCase() === restaurant.name.toLowerCase())
            );
          }).length;
          
          // Instead of counting restaurants per cuisine,
          // we want to count dishes per cuisine
          cuisineMap[restaurant.cuisine] = (cuisineMap[restaurant.cuisine] || 0) + dishesForRestaurant;
        }
      });
      
      // Create chart data showing dish count by cuisine
      const cuisineChartData = Object.entries(cuisineMap)
        .map(([name, value]) => ({ name, value }))
        .filter(item => item.value > 0) // Only include cuisines with dishes
        .sort((a, b) => b.value - a.value);
        
      setCuisineData(cuisineChartData);
    }
  }, [restaurants, dishes]);

  // Helper function to find restaurant name
  const getRestaurantName = (dish) => {
    if (!dish) return 'Unknown';
    
    // Check each possible way the restaurant might be stored
    // First check if restaurant is a populated object with a name
    if (dish.restaurant && typeof dish.restaurant === 'object' && dish.restaurant.name) {
      return dish.restaurant.name;
    }
    
    // Check if restaurantId is available and matches a restaurant name
    if (dish.restaurantId) {
      const restaurant = restaurants.find(r => 
        (r._id && r._id.toString() === dish.restaurantId.toString()) || 
        (r.id && r.id.toString() === dish.restaurantId.toString())
      );
      if (restaurant) return restaurant.name;
    }
    
    // Check if restaurant is a string ID and matches a restaurant
    if (dish.restaurant && typeof dish.restaurant === 'string') {
      const restaurant = restaurants.find(r => 
        (r._id && r._id.toString() === dish.restaurant.toString()) || 
        (r.id && r.id.toString() === dish.restaurant.toString())
      );
      if (restaurant) return restaurant.name;
    }
    
    // Last resort - return the restaurant string if it's a string
    if (dish.restaurant && typeof dish.restaurant === 'string') {
      return dish.restaurant;
    }
    
    return 'Unknown Restaurant';
  };

  // Loading state
  const isLoading = restaurantsLoading || dishesLoading;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={`stat-skeleton-${i}`} className="glass p-6 rounded-lg animate-pulse">
              <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-md mb-4"></div>
              <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl md:text-2xl font-bold">Restaurant Dashboard</h1>
        <div className="text-sm text-muted-foreground">
          <Clock size={16} className="inline mr-1" />
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
      
      {/* Restaurant Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <DashboardCard 
          icon={<Coffee size={24} />}
          title="Total Restaurants"
          value={formatNumber(restaurantStats.totalRestaurants)}
          trend={5}
          footer="Registered restaurants"
        />
        <DashboardCard 
          icon={<Utensils size={24} />}
          title="Total Dishes"
          value={formatNumber(dishes.length)}
          trend={8}
          footer="Available menu items"
        />
        <DashboardCard 
          icon={<Tag size={24} />}
          title="Average Price"
          value={`₹${restaurantStats.avgPrice.toFixed(2)}`}
          trend={3}
          footer="Per dish"
        />
        <DashboardCard 
          icon={<Star size={24} />}
          title="Top Rating"
          value={restaurantStats.topRated.toFixed(1)}
          trend={4}
          footer="Highest rated restaurant"
        />
      </div>
      
      {/* Cuisine Distribution Chart - Updated Title */}
      <div className="glass rounded-lg p-4">
        <h2 className="text-xl font-bold mb-4">Dishes by Cuisine</h2>
        {cuisineData.length > 0 ? (
          <RestaurantCuisineChart data={cuisineData} />
        ) : (
          <div className="flex justify-center items-center h-64">
            <p>No cuisine data available</p>
          </div>
        )}
      </div>
      
      {/* Restaurant List - WITH ACCURATE DISH COUNTS */}
      <div className="glass rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Restaurant Overview</h2>
          <button className="text-primary hover:underline text-sm">View All</button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4">Restaurant</th>
                <th className="text-left py-3 px-4">Cuisine</th>
                <th className="text-left py-3 px-4">Dishes</th>
                <th className="text-left py-3 px-4">Rating</th>
                <th className="text-left py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.slice(0, 5).map((restaurant) => {
                const restaurantId = restaurant._id || restaurant.id;
                const dishCount = restaurantDishCounts[restaurantId] || 0;
                
                return (
                  <tr key={restaurantId} className="border-b border-border hover:bg-muted/50">
                    <td className="py-3 px-4 font-medium">{restaurant.name}</td>
                    <td className="py-3 px-4">{restaurant.cuisine || 'N/A'}</td>
                    <td className="py-3 px-4">{dishCount}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        <Star size={16} className="text-yellow-500 mr-1" />
                        <span>{restaurant.rating?.toFixed(1) || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <button className="text-blue-500 hover:underline">View Menu</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Popular Dishes - WITH CORRECT RESTAURANT NAMES */}
      <div className="glass rounded-lg p-6">
        <div className="flex items-center mb-4">
          <BookOpen size={20} className="mr-2" />
          <h2 className="text-xl font-bold">Popular Dishes</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dishes.slice(0, 6).map(dish => {
            // Handle various formats of restaurant data
            const restaurantName = getRestaurantName(dish);
            console.log(`Dish ${dish.name} restaurant:`, dish.restaurant, 'restaurantId:', dish.restaurantId, 'resolved name:', restaurantName);
            
            return (
              <div key={dish._id || dish.id} className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="font-medium text-lg mb-1">{dish.name}</div>
                <div className="text-sm text-muted-foreground mb-2">
                  {restaurantName}
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold">₹{parseFloat(dish.price || 0).toFixed(2)}</span>
                  <span className="flex items-center">
                    <Star size={14} className="text-yellow-500 mr-1" />
                    {dish.rating?.toFixed(1) || 'N/A'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
