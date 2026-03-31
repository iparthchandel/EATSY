import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { ChevronLeft, Heart, Clock, ShoppingBag, Star, Shield, Truck, Award, Plus, Minus } from 'lucide-react';
import { useState, useContext, useEffect } from 'react';
import { CartContext } from '../context/CartContext';

const DishDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [isFavorited, setIsFavorited] = useState(false);
  const { addToCart } = useContext(CartContext);
  
  // Use effect for validation to prevent render loop issues
  useEffect(() => {
    if (!id || id === 'undefined' || id === 'null') {
      toast.error('Invalid dish ID');
      navigate('/');
    }
  }, [id, navigate]);
  
  // Don't proceed with the query if we have an invalid ID
  if (!id || id === 'undefined' || id === 'null') {
    return null;
  }

  const { data: dish, isLoading, error } = useQuery({
    queryKey: ['dish', id],
    queryFn: async () => {
      try {
        const response = await api.get(`/dishes/${id}`);
        return response.data;
      } catch (error) {
        console.error('API Error:', error);
        throw error;
      }
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto py-8 max-w-7xl px-4 lg:px-8">
          <div className="animate-pulse">
            <div className="h-10 w-24 bg-muted rounded-lg mb-8"></div>
            
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Image skeleton */}
              <div className="space-y-6">
                <div className="aspect-square bg-muted rounded-3xl"></div>
                <div className="flex gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-20 h-20 bg-muted rounded-xl"></div>
                  ))}
                </div>
              </div>
              
              {/* Content skeleton */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="h-8 bg-muted rounded w-3/4"></div>
                  <div className="h-6 bg-muted rounded w-1/2"></div>
                  <div className="h-10 bg-muted rounded w-1/3"></div>
                </div>
                
                <div className="space-y-3">
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-4 bg-muted rounded w-5/6"></div>
                  <div className="h-4 bg-muted rounded w-4/6"></div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted rounded-xl"></div>
                  ))}
                </div>
                
                <div className="h-14 bg-muted rounded-xl w-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !dish) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="container mx-auto py-8 max-w-7xl px-4 lg:px-8">
          <button 
            onClick={() => navigate(-1)}
            className="group flex items-center gap-3 mb-8 px-4 py-2 rounded-xl bg-card hover:bg-muted transition-all duration-300 border shadow-sm"
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Back</span>
          </button>
          
          <div className="max-w-md mx-auto text-center">
            <div className="glass rounded-3xl p-8 border shadow-lg">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-destructive/10 flex items-center justify-center">
                <Shield className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-4">Dish Not Found</h2>
              <p className="text-muted-foreground mb-6">
                Sorry, we couldn't find the dish you're looking for. It might have been removed or the link is invalid.
              </p>
              <button 
                onClick={() => navigate('/dishes')}
                className="btn-primary w-full"
              >
                Browse All Dishes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (newQty) => {
    if (newQty >= 1 && newQty <= 10) {
      setQuantity(newQty);
    }
  };

  const handleAddToCart = () => {
    addToCart({
      id: dish._id,
      name: dish.name,
      price: dish.price,
      image: dish.image,
      quantity
    });
    toast.success(`${dish.name} added to cart! 🛒`);
  };

  const toggleFavorite = () => {
    setIsFavorited(!isFavorited);
    toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites! ❤️');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto py-8 max-w-7xl px-4 lg:px-8">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="group flex items-center gap-3 mb-8 px-4 py-2 rounded-xl bg-card hover:bg-muted transition-all duration-300 border shadow-sm"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back</span>
        </button>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Image Section */}
          <div className="space-y-6">
            <div className="relative group">
              <div className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-muted/50 to-muted shadow-2xl">
                <img 
                  src={dish.image} 
                  alt={dish.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
              
              {/* Badge */}
              <div className="absolute top-4 left-4">
                <div className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-foreground shadow-lg">
                  🔥 Popular
                </div>
              </div>
            </div>
            
            {/* Thumbnail Gallery */}
            <div className="flex gap-3 overflow-x-auto scrollbar-hide">
              {[dish.image, dish.image, dish.image, dish.image].map((img, index) => (
                <div key={index} className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 border-transparent hover:border-primary transition-colors cursor-pointer">
                  <img src={img} alt={`${dish.name} ${index + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
          
          {/* Content Section */}
          <div className="space-y-8">
            {/* Header */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold leading-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                    {dish.name}
                  </h1>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < 4 ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">(4.8) • 127 reviews</span>
                  </div>
                </div>
                
                <button 
                  onClick={toggleFavorite}
                  className={`p-3 rounded-full transition-all duration-300 ${
                    isFavorited 
                      ? 'bg-red-50 text-red-500 hover:bg-red-100' 
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${isFavorited ? 'fill-current' : ''}`} />
                </button>
              </div>
              
              <div className="text-3xl font-bold text-primary">
                ₹{dish.price.toFixed(2)}
              </div>
            </div>
            
            {/* Description */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold">About this dish</h3>
              <p className="text-muted-foreground leading-relaxed">
                {dish.description || "This sandwich is a delightful combination of fresh crisp lettuce, juicy tomato, nestled between two slices of toasted whole wheat bread."}
              </p>
            </div>
            
            {/* Features */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 rounded-xl bg-card border shadow-sm">
                <Clock className="w-6 h-6 mx-auto mb-2 text-primary" />
                <div className="text-sm font-medium">20-30 min</div>
                <div className="text-xs text-muted-foreground">Delivery</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-card border shadow-sm">
                <Truck className="w-6 h-6 mx-auto mb-2 text-primary" />
                <div className="text-sm font-medium">Free</div>
                <div className="text-xs text-muted-foreground">Shipping</div>
              </div>
              <div className="text-center p-4 rounded-xl bg-card border shadow-sm">
                <Award className="w-6 h-6 mx-auto mb-2 text-primary" />
                <div className="text-sm font-medium">Fresh</div>
                <div className="text-xs text-muted-foreground">Quality</div>
              </div>
            </div>
            
            {/* Restaurant Info */}
            {dish.restaurant && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-card to-muted/50 border shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-semibold text-sm">
                      {dish.restaurant.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">From</p>
                    <p className="font-semibold">{dish.restaurant.name}</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">Quantity</span>
                <div className="flex items-center bg-card border rounded-xl overflow-hidden shadow-sm">
                  <button 
                    onClick={() => handleQuantityChange(quantity - 1)}
                    disabled={quantity <= 1}
                    className="p-3 hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-6 py-3 font-semibold text-lg border-x">{quantity}</span>
                  <button 
                    onClick={() => handleQuantityChange(quantity + 1)}
                    disabled={quantity >= 10}
                    className="p-3 hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <button 
                onClick={handleAddToCart}
                className="w-full btn-primary h-14 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-3"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Add to Cart • ₹{(dish.price * quantity).toFixed(2)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DishDetails;
