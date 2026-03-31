import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import { 
  Package, 
  Clock, 
  MapPin, 
  CheckCircle, 
  Phone, 
  Star,
  ArrowLeft,
  User,
  Bike,
  Car,
  Truck,
  Navigation,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/api';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);

  const statusSteps = [
    { 
      key: 'confirmed', 
      label: 'Order Confirmed', 
      icon: CheckCircle, 
      description: 'Your order has been confirmed and is being processed (0-15 seconds)'
    },
    { 
      key: 'preparing', 
      label: 'Preparing', 
      icon: Clock, 
      description: 'Your delicious food is being prepared with care (15-30 seconds)'
    },
    { 
      key: 'out_for_delivery', 
      label: 'Out for Delivery', 
      icon: Navigation, 
      description: 'Your order is on its way to you (30-60 seconds)'
    },
    { 
      key: 'delivered', 
      label: 'Delivered', 
      icon: CheckCircle, 
      description: 'Your order has been delivered successfully (1 minute)'
    }
  ];

  useEffect(() => {
    fetchOrderDetails();
    
    // Set up polling for real-time updates every 5 seconds
    const interval = setInterval(() => {
      fetchOrderDetails();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [orderId]);

  useEffect(() => {
    if (order) {
      const stepIndex = statusSteps.findIndex(step => step.key === order.orderStatus);
      setCurrentStep(stepIndex >= 0 ? stepIndex : 0);
    }
  }, [order]);

  const fetchOrderDetails = async () => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  const getVehicleIcon = (vehicle) => {
    switch (vehicle) {
      case 'bike': return <Bike size={20} className="text-blue-500" />;
      case 'car': return <Car size={20} className="text-green-500" />;
      case 'truck': return <Truck size={20} className="text-orange-500" />;
      default: return <Bike size={20} className="text-blue-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'text-blue-500';
      case 'preparing': return 'text-yellow-500';
      case 'out_for_delivery': return 'text-orange-500';
      case 'delivered': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-GB'),
      time: date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-eatsy-primary/5 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-eatsy-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-eatsy-primary/5 flex items-center justify-center">
        <div className="text-center">
          <Package size={64} className="mx-auto mb-4 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
          <p className="text-muted-foreground mb-4">The order you're looking for doesn't exist or you don't have permission to view it.</p>
          <Link to="/" className="btn-primary">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const orderDateTime = formatDateTime(order.createdAt);
  const estimatedDateTime = order.estimatedDeliveryTime ? formatDateTime(order.estimatedDeliveryTime) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-eatsy-primary/5">
      <div className="container mx-auto max-w-6xl px-4 py-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center mb-4">
            <Link 
              to="/profile" 
              className="mr-4 p-2 hover:bg-muted rounded-lg transition-colors"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-4xl font-bold text-foreground">Order Tracking</h1>
              <p className="text-muted-foreground text-lg">Track your delicious food delivery</p>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Order Status Timeline */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-card rounded-2xl shadow-lg p-8 border mb-8"
            >
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h2>
                  <p className="text-muted-foreground">
                    Placed on {orderDateTime.date} at {orderDateTime.time}
                  </p>
                </div>
                <div className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.orderStatus)} bg-current/10`}>
                  {order.orderStatus.replace('_', ' ').toUpperCase()}
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-muted"></div>
                <div 
                  className="absolute left-6 top-0 w-0.5 bg-eatsy-primary transition-all duration-1000 ease-in-out"
                  style={{ height: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
                ></div>
                
                <div className="space-y-8">
                  {statusSteps.map((step, index) => {
                    const IconComponent = step.icon;
                    const isCompleted = index <= currentStep;
                    const isCurrent = index === currentStep;
                    
                    return (
                      <motion.div
                        key={step.key}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="relative flex items-start"
                      >
                        <motion.div
                          animate={{
                            scale: isCurrent ? 1.1 : 1,
                            backgroundColor: isCompleted ? '#F97316' : '#E5E7EB'
                          }}
                          className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center ${
                            isCompleted ? 'text-white' : 'text-gray-400'
                          }`}
                        >
                          <IconComponent size={20} />
                        </motion.div>
                        
                        <div className="ml-6 flex-1">
                          <h3 className={`text-lg font-semibold ${isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {step.label}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {step.description}
                          </p>
                          {isCurrent && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="mt-2 text-sm text-eatsy-primary font-medium"
                            >
                              In Progress...
                            </motion.div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* Delivery Partner Info */}
            {order.deliveryPartner && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-card rounded-2xl shadow-lg p-6 border"
              >
                <h3 className="text-xl font-bold mb-4">Delivery Partner</h3>
                <div className="flex items-center space-x-4 p-4 bg-muted/30 rounded-xl">
                  <img
                    src={order.deliveryPartner.image}
                    alt={order.deliveryPartner.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-eatsy-primary"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold text-lg">{order.deliveryPartner.name}</h4>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Star size={14} className="text-yellow-500 fill-current" />
                      <span>{order.deliveryPartner.rating}</span>
                      <span>•</span>
                      {getVehicleIcon(order.deliveryPartner.vehicle)}
                      <span className="capitalize">{order.deliveryPartner.vehicle}</span>
                    </div>
                  </div>
                  <motion.a
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    href={`tel:${order.deliveryPartner.phone}`}
                    className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white p-3 rounded-full transition-colors"
                  >
                    <Phone size={18} />
                  </motion.a>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="space-y-6">
            {/* Order Details */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl shadow-lg p-6 border"
            >
              <h3 className="text-xl font-bold mb-4">Order Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono text-sm">{order._id.slice(-8).toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment</span>
                  <span className="text-green-600 font-medium">Paid</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount</span>
                  <span className="font-bold text-lg">₹{order.totalPrice}</span>
                </div>
                {estimatedDateTime && (
                  <div className="pt-3 border-t border-border">
                    <div className="flex items-center space-x-2 text-sm">
                      <Clock size={16} className="text-eatsy-primary" />
                      <span className="text-muted-foreground">Estimated Delivery</span>
                    </div>
                    <p className="font-medium mt-1">
                      {estimatedDateTime.date} at {estimatedDateTime.time}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Order Items */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-card rounded-2xl shadow-lg p-6 border"
            >
              <h3 className="text-xl font-bold mb-4">Order Items</h3>
              <div className="space-y-4">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <img
                      src={item.image || '/placeholder.svg'}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-medium">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Delivery Address */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-card rounded-2xl shadow-lg p-6 border"
            >
              <h3 className="text-xl font-bold mb-4">Delivery Address</h3>
              <div className="flex items-start space-x-3">
                <MapPin size={20} className="text-eatsy-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium">{order.shippingAddress.address}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {order.shippingAddress.country}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Help Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gradient-to-r from-eatsy-primary/10 to-eatsy-primary/5 rounded-2xl p-6 border border-eatsy-primary/20"
            >
              <div className="flex items-center space-x-2 mb-3">
                <Info size={20} className="text-eatsy-primary" />
                <h3 className="font-bold text-eatsy-primary">Need Help?</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Having issues with your order? Contact our support team for assistance.
              </p>
              <button className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                Contact Support
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
