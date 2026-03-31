import { useState, useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { CartContext } from '../../context/CartContext';
import { 
  ShoppingCart, 
  User, 
  Menu, 
  X, 
  LogOut, 
  Settings, 
  Heart,
  LayoutDashboard 
} from 'lucide-react';
import CartDrawer from '../cart/CartDrawer';

const NavBar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { currentUser, logout, isAdmin } = useContext(AuthContext);
  const { cartCount } = useContext(CartContext);
  
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleProfile = () => setIsProfileOpen(!isProfileOpen);
  
  // Enhanced cart toggle with logging
  const toggleCart = () => {
    console.log("Cart toggle clicked, current state:", isCartOpen);
    setIsCartOpen(prevState => !prevState);
  };
  
  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isProfileOpen && !event.target.closest('.profile-menu')) {
        setIsProfileOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileOpen]);
  
  return (
    <>
      <nav className="bg-background/80 backdrop-blur-md sticky top-0 z-40 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link to="/" className="text-2xl font-bold text-eatsy-primary">
              Eatsy
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-8">
              <Link to="/" className="hover:text-eatsy-primary transition-colors">
                Home
              </Link>
              <Link to="/restaurants" className="hover:text-eatsy-primary transition-colors">
                Restaurants
              </Link>
              <Link to="/blog" className="hover:text-eatsy-primary transition-colors">
                Blog
              </Link>
              <Link to="/contact" className="hover:text-eatsy-primary transition-colors">
                Contact
              </Link>
            </div>
            
            {/* Right side items */}
            <div className="flex items-center space-x-4">
              {/* Cart button - enhanced with explicit aria role */}
              <button 
                onClick={toggleCart}
                className="relative hover:text-eatsy-primary transition-colors p-2"
                aria-label="Open shopping cart"
                role="button"
              >
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-eatsy-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              
              {currentUser ? (
                <div className="relative profile-menu">
                  <button 
                    onClick={toggleProfile}
                    className="flex items-center rounded-full overflow-hidden border-2 border-transparent hover:border-eatsy-primary transition-all"
                  >
                    <img 
                      src={currentUser.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}`}
                      alt={currentUser.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  </button>
                  
                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-card rounded-lg shadow-lg overflow-hidden z-50 py-1 border border-border">
                      <div className="px-4 py-2 border-b border-border">
                        <p className="font-medium truncate">{currentUser.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
                      </div>
                      
                      <Link to="/profile" className="flex items-center px-4 py-2 hover:bg-muted">
                        <User size={16} className="mr-2" />
                        Profile
                      </Link>
                      
                      <Link to="/favorites" className="flex items-center px-4 py-2 hover:bg-muted">
                        <Heart size={16} className="mr-2" />
                        Favorites
                      </Link>
                      
                      <Link to="/settings" className="flex items-center px-4 py-2 hover:bg-muted">
                        <Settings size={16} className="mr-2" />
                        Settings
                      </Link>
                      
                      {/* Admin Dashboard Option - Only shown for admin users */}
                      {(currentUser.isAdmin || currentUser.role === 'admin') && (
                        <Link to="/admin" className="flex items-center px-4 py-2 hover:bg-muted text-eatsy-primary">
                          <LayoutDashboard size={16} className="mr-2" />
                          Admin Dashboard
                        </Link>
                      )}
                      
                      <button 
                        onClick={logout}
                        className="flex items-center px-4 py-2 hover:bg-muted w-full text-left text-red-500"
                      >
                        <LogOut size={16} className="mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link to="/login" className="btn-text">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Sign Up
                  </Link>
                </div>
              )}
              
              {/* Mobile menu button */}
              <button className="md:hidden" onClick={toggleMenu}>
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
          
          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="mt-4 md:hidden">
              <div className="flex flex-col space-y-4 py-4">
                <Link to="/" className="hover:text-eatsy-primary transition-colors">
                  Home
                </Link>
                <Link to="/restaurants" className="hover:text-eatsy-primary transition-colors">
                  Restaurants
                </Link>
                <Link to="/blog" className="hover:text-eatsy-primary transition-colors">
                  Blog
                </Link>
                <Link to="/contact" className="hover:text-eatsy-primary transition-colors">
                  Contact
                </Link>
                
                {!currentUser && (
                  <>
                    <Link to="/login" className="btn-text">
                      Login
                    </Link>
                    <Link to="/register" className="btn-primary inline-block">
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>
      
      {/* Cart Drawer - moved outside nav for better z-index handling */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default NavBar;
