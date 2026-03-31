import { Link } from 'react-router-dom';
import { Star, Clock } from 'lucide-react';

const RestaurantCard = ({ restaurant }) => {
  // Helper function to convert price level to descriptive text
  const getPriceLevelText = (priceLevel) => {
    switch (priceLevel) {
      case '$':
        return 'Budget';
      case '$$':
        return 'Moderate';
      case '$$$':
        return 'Expensive';
      case '$$$$':
        return 'Luxury';
      default:
        return priceLevel;
    }
  };

  return (
    <Link 
      to={`/restaurants/${restaurant.id}`}
      className="block glass rounded-lg overflow-hidden card-hover"
    >
      <div className="h-48 overflow-hidden">
        <img 
          src={restaurant.image} 
          alt={restaurant.name} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>
      
      <div className="p-4 space-y-2">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-lg line-clamp-1">{restaurant.name}</h3>
          <span className="px-2 py-1 rounded-full text-xs bg-muted">
            {restaurant.cuisine}
          </span>
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-2">{restaurant.description}</p>
        
        <div className="flex items-center justify-between pt-2 text-sm">
          <div className="flex items-center">
            <Star size={16} className="text-eatsy-accent mr-1" />
            <span>{restaurant.rating}</span>
          </div>
          
          <div className="flex items-center">
            <Clock size={16} className="mr-1" />
            <span>{restaurant.deliveryTime}</span>
          </div>
          
          <span>{getPriceLevelText(restaurant.priceLevel)}</span>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;
