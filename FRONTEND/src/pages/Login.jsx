import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'sonner';
import { Eye, EyeOff, Apple, Coffee, Cookie, Fish, UtensilsCrossed, Pizza, IceCream, Cherry } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login } = useContext(AuthContext);
  
  const validateForm = () => {
    if (!email.trim()) {
      toast.error('Email is required');
      return false;
    }
    
    if (!password) {
      toast.error('Password is required');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    
    return true;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      setIsSubmitting(true);
      await login(email, password);
      // Login function in AuthContext handles success notification and redirection
    } catch (error) {
      console.error('Login error in component:', error);
      // Error is handled in AuthContext
    } finally {
      setIsSubmitting(false);
    }
  };

  // Food icons for background pattern
  const foodIcons = [
    { Icon: UtensilsCrossed, className: 'top-10 left-10' },
    { Icon: Pizza, className: 'top-16 right-20' },
    { Icon: Coffee, className: 'top-32 left-32' },
    { Icon: Cookie, className: 'top-20 right-40' },
    { Icon: Fish, className: 'top-40 left-16' },
    { Icon: IceCream, className: 'top-48 right-16' },
    { Icon: Apple, className: 'top-56 left-40' },
    { Icon: Cherry, className: 'top-64 right-32' },
    { Icon: Pizza, className: 'bottom-20 left-20' },
    { Icon: Coffee, className: 'bottom-32 right-24' },
    { Icon: Cookie, className: 'bottom-16 left-44' },
    { Icon: UtensilsCrossed, className: 'bottom-40 right-40' },
    { Icon: Fish, className: 'bottom-48 left-24' },
    { Icon: IceCream, className: 'bottom-24 right-48' },
    { Icon: Apple, className: 'bottom-56 left-48' },
    { Icon: Cherry, className: 'bottom-12 right-12' },
    // Additional icons for more density
    { Icon: Coffee, className: 'top-8 left-64' },
    { Icon: Pizza, className: 'top-72 left-8' },
    { Icon: Cookie, className: 'top-24 left-72' },
    { Icon: Fish, className: 'top-80 right-8' },
    { Icon: Apple, className: 'top-36 right-64' },
    { Icon: Cherry, className: 'top-44 left-56' },
    { Icon: IceCream, className: 'top-52 right-56' },
    { Icon: UtensilsCrossed, className: 'top-60 left-24' },
    { Icon: Pizza, className: 'top-68 right-72' },
    { Icon: Coffee, className: 'top-76 left-40' },
    { Icon: Cookie, className: 'bottom-8 left-64' },
    { Icon: Fish, className: 'bottom-72 left-8' },
    { Icon: Apple, className: 'bottom-64 right-8' },
    { Icon: Cherry, className: 'bottom-36 left-72' },
    { Icon: IceCream, className: 'bottom-28 left-56' },
    { Icon: UtensilsCrossed, className: 'bottom-44 right-64' },
    { Icon: Pizza, className: 'bottom-52 left-32' },
    { Icon: Coffee, className: 'bottom-60 right-56' },
    { Icon: Cookie, className: 'bottom-68 left-72' },
    { Icon: Fish, className: 'bottom-76 right-24' },
    // More scattered positions
    { Icon: Apple, className: 'top-14 left-20' },
    { Icon: Cherry, className: 'top-26 right-12' },
    { Icon: IceCream, className: 'top-38 left-8' },
    { Icon: UtensilsCrossed, className: 'top-50 right-8' },
    { Icon: Pizza, className: 'top-62 left-12' },
    { Icon: Coffee, className: 'top-74 right-20' },
    { Icon: Cookie, className: 'bottom-14 right-8' },
    { Icon: Fish, className: 'bottom-26 left-8' },
    { Icon: Apple, className: 'bottom-38 right-12' },
    { Icon: Cherry, className: 'bottom-50 left-12' },
    { Icon: IceCream, className: 'bottom-62 right-20' },
    { Icon: UtensilsCrossed, className: 'bottom-74 left-20' },
  ];
  
  return (
    <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: '#1a1a1a' }}>
      {/* Background Pattern */}
      <div className="absolute inset-0">
        {foodIcons.map((item, index) => {
          const { Icon, className } = item;
          return (
            <Icon
              key={index}
              className={`absolute text-gray-600 opacity-10 w-8 h-8 ${className}`}
            />
          );
        })}
      </div>
      
      {/* Dark Grey Wave Decorations */}
      <div className="absolute bottom-0 left-0 w-96 h-96">
        <div
          className="w-full h-full rounded-full"
          style={{
            background: 'linear-gradient(135deg, #374151 0%, #1F2937 100%)',
            transform: 'translate(-50%, 50%)',
          }}
        />
      </div>
      <div className="absolute bottom-0 right-0 w-80 h-80">
        <div
          className="w-full h-full rounded-full"
          style={{
            background: 'linear-gradient(135deg, #374151 0%, #1F2937 100%)',
            transform: 'translate(30%, 40%)',
          }}
        />
      </div>
      
      {/* Main Content */}
      <div className="min-h-screen flex items-center justify-center p-6 relative z-10">
        <div 
          className="w-full max-w-md p-8 rounded-3xl shadow-2xl border border-gray-700"
          style={{ backgroundColor: '#2a2a2a' }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="mx-auto mb-4 flex items-center justify-center">
              <span className="text-red-400 font-bold text-3xl">Eatsy.</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
            <p className="text-gray-400">Sign in to continue to Eatsy</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-4 bg-gray-700 border border-gray-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-white placeholder-gray-400"
                placeholder="you@yourmail.com"
                disabled={isSubmitting}
              />
            </div>
            
            <div className="space-y-2">
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-4 bg-gray-700 border border-gray-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-white placeholder-gray-400"
                  placeholder="••••••••"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              
              <div className="text-right">
                <Link 
                  to="/forgot-password" 
                  className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                >
                  forgot password?
                </Link>
              </div>
            </div>
            
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-red-400 to-red-500 hover:from-red-500 hover:to-red-600 text-white rounded-2xl font-semibold transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </div>
              ) : (
                'Next →'
              )}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
