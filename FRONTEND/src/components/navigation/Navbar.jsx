import { useState, useContext, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ThemeContext } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { Menu, X, Moon, Sun, ShoppingCart, Search, LogOut, User, ChevronDown, MessageCircle } from 'lucide-react';
import ChatModal from '../ChatModal';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const { cartItems } = useCart(); // Use the cart context instead of local state
  const { currentUser, logout } = useContext(AuthContext);
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();

  console.log('Navbar render - isChatModalOpen:', isChatModalOpen, 'currentUser:', !!currentUser);

  // Remove the useEffect for fetching cart items as we now use the CartContext

  const navLinks = [
    { text: 'Home', path: '/' },
    { text: 'Blog', path: '/blog' },
    { text: 'Contact', path: '/contact' }
  ];

  const menuLinks = [
    { text: 'Products', path: '/products' },
    { text: 'Categories', path: '/categories' },
    { text: 'Special Offers', path: '/offers' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  return (
    <>
      <header className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-background/80 backdrop-blur shadow-md' : 'bg-transparent'
    }`}>
      <nav className="container mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="flex items-center">
          <span className="text-2xl font-bold text-eatsy-primary">
            Eatsy<span className="text-eatsy-accent">.</span>
          </span>
        </Link>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          <div className="flex items-center space-x-8">
            {navLinks.map((link, index) => (
              <Link 
                key={index}
                to={link.path}
                className={`text-foreground hover:text-eatsy-primary transition-colors ${
                  location.pathname === link.path ? 'font-medium text-eatsy-primary' : ''
                }`}
              >
                {link.text}
              </Link>
            ))}
            
            {/* Menu Dropdown */}
            <div className="relative group">
              <button 
                className="flex items-center space-x-1 text-foreground hover:text-eatsy-primary transition-colors"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <span>Menu</span>
                <ChevronDown size={16} className="group-hover:rotate-180 transition-transform duration-200" />
              </button>
              <div className="absolute left-0 mt-2 w-48 bg-background border border-border rounded-md shadow-lg py-1 z-50 hidden group-hover:block">
                {menuLinks.map((link, index) => (
                  <Link 
                    key={index}
                    to={link.path}
                    className="block px-4 py-2 text-sm hover:bg-muted/50 transition-colors"
                  >
                    {link.text}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              className="p-2 rounded-full hover:bg-muted transition-colors"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <button 
              className="p-2 rounded-full hover:bg-muted transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>
            
            {/* Removed notification icon as requested */}
            
            {currentUser && (
              <button
                onClick={() => {
                  console.log('🔵 Chat button clicked, current state:', isChatModalOpen);
                  setIsChatModalOpen(true);
                  console.log('🔵 Setting isChatModalOpen to true');
                  setTimeout(() => {
                    console.log('🔵 After timeout, isChatModalOpen should be:', true);
                  }, 100);
                }}
                className="p-2 rounded-full hover:bg-muted transition-colors relative group"
                aria-label="Messages"
                title="Messages"
              >
                <MessageCircle size={20} />
                <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="absolute -top-8 right-0 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                  Messages
                </span>
              </button>
            )}
            
            <Link 
              to="/cart"
              className="p-2 rounded-full hover:bg-muted transition-colors relative"
              aria-label="Cart"
            >
              <ShoppingCart size={20} />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-eatsy-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </Link>
            
            {currentUser ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 p-2 rounded-full hover:bg-muted transition-colors">
                  <div className="w-8 h-8 rounded-full bg-eatsy-secondary flex items-center justify-center text-white">
                    {currentUser.name.charAt(0)}
                  </div>
                </button>
                
                <div className="absolute right-0 mt-2 w-48 bg-background border border-border rounded-md shadow-lg py-1 z-50 hidden group-hover:block">
                  <div className="px-4 py-2 border-b border-border">
                    <p className="text-sm font-medium">{currentUser.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
                  </div>
                  <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-muted/50 transition-colors">
                    Profile
                  </Link>
                  <Link to="/orders" className="block px-4 py-2 text-sm hover:bg-muted/50 transition-colors">
                    Orders
                  </Link>
                  {currentUser.role === 'admin' && (
                    <Link to="/admin" className="block px-4 py-2 text-sm hover:bg-muted/50 transition-colors">
                      Admin Dashboard
                    </Link>
                  )}
                  <button 
                    onClick={logout}
                    className="w-full text-left block px-4 py-2 text-sm hover:bg-muted/50 transition-colors text-destructive flex items-center"
                  >
                    <LogOut size={16} className="mr-2" />
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <Link 
                to="/login"
                className="flex items-center space-x-2 btn-primary"
              >
                <User size={18} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
        
        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center">
          <button 
            className="text-foreground p-2"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>
      
      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden bg-background border border-border absolute top-full left-0 right-0 p-4 shadow-lg animate-fade-in">
          <div className="flex flex-col space-y-4">
            {navLinks.map((link, index) => (
              <Link 
                key={index}
                to={link.path}
                className={`text-foreground p-2 rounded-md hover:bg-muted/50 transition-colors ${
                  location.pathname === link.path ? 'bg-muted/50 font-medium' : ''
                }`}
              >
                {link.text}
              </Link>
            ))}
            
            {/* Menu section in mobile */}
            <div className="pl-2 text-sm font-medium text-muted-foreground">Menu</div>
            {menuLinks.map((link, index) => (
              <Link 
                key={index}
                to={link.path}
                className="text-foreground p-2 pl-4 rounded-md hover:bg-muted/50 transition-colors"
              >
                {link.text}
              </Link>
            ))}
            
            <hr className="border-border" />
            
            {currentUser && (
              <div className="flex items-center space-x-2 p-2">
                <div className="w-8 h-8 rounded-full bg-eatsy-secondary flex items-center justify-center text-white">
                  {currentUser.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium">{currentUser.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
                </div>
              </div>
            )}
            
            {currentUser && (
              <>
                <Link to="/profile" className="text-foreground p-2 rounded-md hover:bg-muted/50 transition-colors">
                  Profile
                </Link>
                <Link to="/orders" className="text-foreground p-2 rounded-md hover:bg-muted/50 transition-colors">
                  Orders
                </Link>
                {currentUser.role === 'admin' && (
                  <Link to="/admin" className="text-foreground p-2 rounded-md hover:bg-muted/50 transition-colors">
                    Admin Dashboard
                  </Link>
                )}
              </>
            )}
            
            <div className="flex items-center justify-between p-2">
              <button 
                className="p-2 rounded-full hover:bg-muted/50 transition-colors"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              
              <button 
                className="p-2 rounded-full hover:bg-muted/50 transition-colors"
                aria-label="Search"
              >
                <Search size={20} />
              </button>
              
              {/* Removed notification icon from mobile menu */}
              
              <Link 
                to="/cart"
                className="p-2 rounded-full hover:bg-muted/50 transition-colors relative"
                aria-label="Cart"
              >
                <ShoppingCart size={20} />
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-eatsy-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {cartItems.length}
                  </span>
                )}
              </Link>
            </div>
            
            {currentUser ? (
              <button 
                onClick={logout}
                className="w-full p-2 rounded-md hover:bg-destructive/10 transition-colors flex items-center space-x-2 text-destructive"
              >
                <LogOut size={20} />
                <span>Sign out</span>
              </button>
            ) : (
              <Link 
                to="/login"
                className="w-full p-2 rounded-md bg-eatsy-primary hover:bg-eatsy-primary/90 text-white transition-colors flex items-center space-x-2 justify-center"
              >
                <User size={20} />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
    
    {/* Chat Modal - Outside header to avoid z-index stacking context issues */}
    <ChatModal 
      isOpen={isChatModalOpen} 
      onClose={() => {
        console.log('Closing chat modal');
        setIsChatModalOpen(false);
      }} 
    />
    </>
  );
};

export default Navbar;
