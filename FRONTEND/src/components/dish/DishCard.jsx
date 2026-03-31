import { Link } from 'react-router-dom';
import { ShoppingCart, Plus, Heart } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';

const DishCard = ({ dish, showAddToCart = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorited } = useFavorites();

  // Make sure we have a valid ID before creating a link
  if (!dish || !dish._id) {
    console.error('DishCard received dish with missing ID:', dish);
    return null;
  }

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Create cart item object
    const cartItem = {
      id: dish._id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      category: dish.category,
      description: dish.description,
      restaurantId: dish.restaurant?._id || dish.restaurantId,
      restaurantName: dish.restaurant?.name || dish.restaurantName,
      quantity: 1
    };
    
    addToCart(cartItem);
  };

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const restaurantId = dish.restaurant?._id || dish.restaurantId;
    toggleFavorite(dish._id, restaurantId);
  };

  const isItemFavorited = isFavorited(dish._id);

  return (
    <Link 
      to={`/dishes/${dish._id}`} 
      className="block glass rounded-lg overflow-hidden card-hover h-full flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={dish.image} 
          alt={dish.name} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        
        {/* Like button - moved to top left */}
        <button 
          className={`absolute top-2 left-2 p-1.5 rounded-full hover:bg-white transition-colors z-10 ${
            isItemFavorited ? 'bg-red-100 text-red-500' : 'bg-white/80'
          }`}
          onClick={handleToggleFavorite}
          aria-label={isItemFavorited ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={18} className={isItemFavorited ? 'fill-current' : ''} />
        </button>
        
        {/* Price tag - kept in top right */}
        <div className="absolute top-2 right-2 bg-eatsy-primary/90 px-3 py-1 rounded-full text-white font-medium text-sm">
          ₹{dish.price.toFixed(2)}
        </div>
        
        {/* Quick add to cart */}
        {showAddToCart && (
          <div 
            className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 transform transition-transform duration-300 ${
              isHovered ? 'translate-y-0' : 'translate-y-full'
            }`}
          >
            <button 
              className="w-full bg-white text-eatsy-primary hover:bg-white/90 py-2 rounded-md flex items-center justify-center space-x-2 transition-colors"
              onClick={handleAddToCart}
            >
              <Plus size={16} />
              <span>Add to Cart</span>
            </button>
          </div>
        )}
      </div>
      
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <h3 className="font-semibold text-base leading-tight line-clamp-2">{dish.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{dish.description}</p>
        </div>
        
        <div className="flex items-center justify-between pt-3 mt-auto">
          <span className="text-sm text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">{dish.category}</span>
          
          {!showAddToCart && (
            <button 
              className="p-2 rounded-full hover:bg-muted transition-colors flex-shrink-0"
              onClick={handleAddToCart}
              aria-label="Add to cart"
            >
              <ShoppingCart size={16} />
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default DishCard;
