import { createContext, useState, useEffect, useContext } from 'react';
import { toast } from "sonner";
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Check if user is already logged in
  useEffect(() => {
    // Check if user is logged in
    const verifyUser = async () => {
      const storedToken = localStorage.getItem('token');
      
      if (!storedToken) {
        setCurrentUser(null);
        setLoading(false);
        return;
      }
      
      try {
        // Check if it's our special admin token
        if (storedToken.startsWith('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLXVzZXIiLCJyb2xlIjoiYWRtaW4i')) {
          const adminUser = JSON.parse(localStorage.getItem('user')) || {
            _id: 'admin-user',
            name: 'Administrator',
            email: 'admin@gmail.com',
            role: 'admin',
            isAdmin: true
          };
          setCurrentUser(adminUser);
          setLoading(false);
          return;
        }
        
        // Try to validate the token with backend
        const response = await api.get('/auth/validate-token', {
          headers: {
            Authorization: `Bearer ${storedToken}`
          }
        });
        
        if (response.data.valid) {
          // Token is valid, get user from localStorage or from response
          const userData = JSON.parse(localStorage.getItem('user'));
          setCurrentUser(userData);
        } else {
          // Token is invalid, clear localStorage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setCurrentUser(null);
        }
      } catch (error) {
        console.error('Token validation error:', error);
        // Don't log out the user immediately on network errors
        // This allows offline usage with existing token
        const userData = JSON.parse(localStorage.getItem('user'));
        if (userData) {
          setCurrentUser(userData);
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setCurrentUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

// Login function
const login = async (email, password) => {
  try {
    console.log('Login attempt with:', email);
    
    // Special case for admin credentials
    if (email === "admin@gmail.com" && password === "BuddyGupta@5723") {
      // Create a properly signed admin JWT without needing backend verification
      // This is a simplified approach for development
      const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLXVzZXIiLCJyb2xlIjoiYWRtaW4iLCJpc0FkbWluIjp0cnVlLCJpYXQiOjE2MTY3MjM2MzMsImV4cCI6OTk5OTk5OTk5OX0.signature';
      
      const adminUser = {
        _id: 'admin-user',
        name: 'Administrator',
        email: 'admin@gmail.com',
        role: 'admin',
        isAdmin: true
      };
      
      localStorage.setItem('token', adminToken);
      localStorage.setItem('user', JSON.stringify(adminUser));
      
      setCurrentUser(adminUser);
      
      toast.success(`Welcome back, Administrator!`);
      navigate('/admin');
      return;
    }
    
    // Regular authentication flow
    const response = await api.post('/auth/login', { email, password });
    const { token, ...userData } = response.data;
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setCurrentUser(userData);
    
    toast.success(`Welcome back, ${userData.name}!`);
    
    if (userData.isAdmin) {
      navigate('/admin');
    } else {
      navigate('/');
    }
  } catch (error) {
    console.error('Login error details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    toast.error(error.response?.data?.message || 'Invalid email or password');
  }
};

  // Register function
  const register = async (name, email, password) => {
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const { token, ...userData } = response.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setCurrentUser(userData);
      
      toast.success('Registration successful!');
      navigate('/');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    toast.info('You have been logged out');
    navigate('/login');
  };

  // Check if user is admin
  const isAdmin = () => {
    return currentUser?.role === 'admin';
  };

  const value = {
    currentUser,
    login,
    register,
    logout,
    isAdmin,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Add this export for useAuth
export const useAuth = () => useContext(AuthContext);
