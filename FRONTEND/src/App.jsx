import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from "sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useEffect } from 'react';

// Context
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CartProvider } from './context/CartContext';
import { BlogProvider } from './context/BlogContext';
import { AddressProvider } from './context/AddressContext';
import { FavoritesProvider } from './context/FavoritesContext';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Restaurant from './pages/Restaurant';
import DishDetails from './pages/DishDetails';
import Blog from './pages/Blog';
import CreatePost from './pages/CreatePost';
import Contact from './pages/Contact';
import Profile from './pages/Profile';
import UserProfile from './pages/UserProfile';
import Orders from './pages/Orders';
import OrderTracking from './pages/OrderTracking';
import Dashboard from './pages/admin/Dashboard';
import RestaurantsManage from './pages/admin/RestaurantsManage';
import DishesManage from './pages/admin/DishesManage';
import NotFound from './pages/NotFound';
import BlogPost from './pages/BlogPost';

// Layouts
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Cart from './components/cart/Cart';
import OrderConfirmation from './components/order/OrderConfirmation';
import ImageUploadExample from './components/examples/ImageUploadExample';

const queryClient = new QueryClient();

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-pulse text-4xl font-bold text-primary">
          Eatsy<span className="text-accent">.</span>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router>
          <CartProvider>
            <AuthProvider>
              <FavoritesProvider>
                <AddressProvider>
                  <BlogProvider>
                  <Toaster position="top-center" richColors />
                  <Routes>
                  {/* Public routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  
                  {/* Protected routes with main layout */}
                  <Route path="/" element={
                    <ProtectedRoute>
                      <MainLayout />
                    </ProtectedRoute>
                  }>
                    <Route index element={<Home />} />
                    <Route path="restaurants/:id" element={<Restaurant />} />
                    <Route path="dishes/:id" element={<DishDetails />} />
                    <Route path="blog" element={<Blog />} />
                    <Route path="blog/create" element={<CreatePost />} />
                    <Route path="blog/:id" element={<BlogPost />} />
                    <Route path="user/:userId" element={<UserProfile />} />
                    <Route path="contact" element={<Contact />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="orders/:orderId" element={<OrderTracking />} />
                    <Route path="cart" element={<Cart />} />
                    <Route path="image-upload-test" element={<ImageUploadExample />} />
                  </Route>
                  
                  {/* Admin routes */}
                  <Route path="/admin" element={
                    <AdminRoute>
                      <AdminLayout />
                    </AdminRoute>
                  }>
                    <Route index element={<Dashboard />} />
                    <Route path="restaurants" element={<RestaurantsManage />} />
                    <Route path="dishes" element={<DishesManage />} />
                  </Route>
                  
                  {/* 404 route */}
                  <Route path="*" element={<NotFound />} />
                  <Route path="/order-confirmation" element={<OrderConfirmation />} />
                </Routes>
              </BlogProvider>
            </AddressProvider>
          </FavoritesProvider>
        </AuthProvider>
        </CartProvider>
      </Router>
    </ThemeProvider>
  </QueryClientProvider>
  );
}

export default App;
