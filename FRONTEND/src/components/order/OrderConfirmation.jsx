import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  Clock, 
  ArrowRight, 
  Package, 
  MapPin, 
  Star,
  User,
  Phone,
  Bike,
  Car,
  Truck
} from 'lucide-react';

const OrderConfirmation = () => {
  const location = useLocation();
  const { orderId, paymentId } = location.state || {};
  
  // Static delivery partners data
  const deliveryPartners = [
    {
      id: 1,
      name: "Rajesh Kumar",
      rating: 4.8,
      phone: "+91 98765 43210",
      vehicle: "bike",
      image: "https://i.pravatar.cc/150?img=10",
      deliveries: 2847
    },
    {
      id: 2,
      name: "Priya Sharma",
      rating: 4.9,
      phone: "+91 87654 32109",
      vehicle: "car",
      image: "https://i.pravatar.cc/150?img=25",
      deliveries: 1923
    },
    {
      id: 3,
      name: "Mohammad Ali",
      rating: 4.7,
      phone: "+91 76543 21098",
      vehicle: "bike",
      image: "https://i.pravatar.cc/150?img=30",
      deliveries: 3251
    },
    {
      id: 4,
      name: "Sneha Patel",
      rating: 4.8,
      phone: "+91 65432 10987",
      vehicle: "car",
      image: "https://i.pravatar.cc/150?img=35",
      deliveries: 2156
    },
    {
      id: 5,
      name: "Vikram Singh",
      rating: 4.6,
      phone: "+91 54321 09876",
      vehicle: "bike",
      image: "https://i.pravatar.cc/150?img=40",
      deliveries: 1789
    }
  ];

  const [assignedPartner, setAssignedPartner] = useState(null);
  const [isAssigning, setIsAssigning] = useState(true);
  const [progress, setProgress] = useState(0);
  const [deliveryStatus, setDeliveryStatus] = useState(0); // 0: Order Placed, 1: Preparing, 2: On Way, 3: Delivered

  const getVehicleIcon = (vehicle) => {
    switch (vehicle) {
      case 'bike': return <Bike size={16} className="text-blue-500" />;
      case 'car': return <Car size={16} className="text-green-500" />;
      case 'truck': return <Truck size={16} className="text-orange-500" />;
      default: return <Bike size={16} className="text-blue-500" />;
    }
  };

  // Assign delivery partner after 10 seconds with progress animation
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          const randomPartner = deliveryPartners[Math.floor(Math.random() * deliveryPartners.length)];
          setAssignedPartner(randomPartner);
          setIsAssigning(false);
          return 100;
        }
        return prev + 1;
      });
    }, 100); // Update every 100ms for smooth animation

    return () => clearInterval(interval);
  }, []);

  // Simulate delivery progress
  useEffect(() => {
    if (!isAssigning) {
      const statusInterval = setInterval(() => {
        setDeliveryStatus(prev => {
          if (prev < 3) return prev + 1;
          clearInterval(statusInterval);
          return prev;
        });
      }, 15000); // Change status every 15 seconds (total 1 minute)

      return () => clearInterval(statusInterval);
    }
  }, [isAssigning]);

  const statusSteps = [
    { label: "Order Placed", icon: Package },
    { label: "Preparing", icon: Clock },
    { label: "On Way", icon: MapPin },
    { label: "Delivered", icon: CheckCircle }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-eatsy-primary/5 via-background to-eatsy-primary/10 py-8">
      <div className="container mx-auto max-w-4xl px-4">
        
        {/* Success Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <CheckCircle size={40} className="text-white" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold text-foreground mb-2"
          >
            Order Confirmed! 🎉
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-muted-foreground text-lg"
          >
            Your delicious food is being prepared with love
          </motion.p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Order Details Card */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
            className="bg-card rounded-2xl shadow-lg p-6 border"
          >
            <div className="flex items-center mb-6">
              <Package className="mr-3 text-eatsy-primary" size={24} />
              <h2 className="text-2xl font-bold">Order Details</h2>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 p-4 rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">Order ID</p>
                  <p className="font-mono font-semibold text-sm">{orderId || 'rcpt_hrdn78d3i9o'}</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">Payment ID</p>
                  <p className="font-mono font-semibold text-sm">{paymentId || 'pay_RAhNowQeEACJy'}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 p-4 rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">Date</p>
                  <p className="font-semibold">{new Date().toLocaleDateString('en-GB')}</p>
                </div>
                <div className="bg-muted/50 p-4 rounded-xl">
                  <p className="text-sm text-muted-foreground mb-1">Status</p>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                    <p className="font-semibold text-green-600">Paid</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Time Estimate */}
            <div className="mt-6 p-4 bg-gradient-to-r from-eatsy-primary/10 to-eatsy-primary/5 rounded-xl">
              <div className="flex items-center mb-3">
                <Clock className="mr-2 text-eatsy-primary" size={20} />
                <h3 className="font-semibold">Estimated Delivery</h3>
              </div>
              <p className="text-2xl font-bold text-eatsy-primary">1 minute</p>
            </div>
          </motion.div>

          {/* Delivery Partner Assignment */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 }}
            className="bg-card rounded-2xl shadow-lg p-6 border"
          >
            <div className="flex items-center mb-6">
              <User className="mr-3 text-eatsy-primary" size={24} />
              <h2 className="text-2xl font-bold">Delivery Partner</h2>
            </div>

            <AnimatePresence mode="wait">
              {isAssigning ? (
                <motion.div
                  key="assigning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-8"
                >
                  <div className="w-20 h-20 bg-eatsy-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <User size={32} className="text-eatsy-primary" />
                    </motion.div>
                  </div>
                  <p className="text-lg font-semibold mb-4">Assigning delivery partner...</p>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-muted rounded-full h-3 mb-2">
                    <motion.div
                      className="bg-gradient-to-r from-eatsy-primary to-eatsy-primary/80 h-3 rounded-full"
                      style={{ width: `${progress}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">{progress}% complete</p>
                </motion.div>
              ) : (
                <motion.div
                  key="assigned"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center space-x-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                    <motion.img
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200 }}
                      src={assignedPartner?.image}
                      alt={assignedPartner?.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-green-500"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{assignedPartner?.name}</h3>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Star size={14} className="text-yellow-500 fill-current" />
                        <span>{assignedPartner?.rating}</span>
                        <span>•</span>
                        <span>{assignedPartner?.deliveries} deliveries</span>
                      </div>
                      <div className="flex items-center mt-1">
                        {getVehicleIcon(assignedPartner?.vehicle)}
                        <span className="ml-1 text-sm capitalize">{assignedPartner?.vehicle}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <span className="text-sm text-muted-foreground">Contact Number</span>
                    <div className="flex items-center">
                      <Phone size={14} className="mr-1" />
                      <span className="font-mono text-sm">{assignedPartner?.phone}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Delivery Status Progress */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="mt-8 bg-card rounded-2xl shadow-lg p-6 border"
        >
          <h2 className="text-2xl font-bold mb-6 text-center">Order Progress</h2>
          
          <div className="flex justify-between items-center mb-4">
            {statusSteps.map((step, index) => {
              const IconComponent = step.icon;
              const isActive = index <= deliveryStatus;
              const isCurrent = index === deliveryStatus;
              
              return (
                <div key={index} className="flex flex-col items-center flex-1">
                  <motion.div
                    animate={{
                      scale: isCurrent ? 1.1 : 1,
                      backgroundColor: isActive ? '#F97316' : '#E5E7EB'
                    }}
                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                      isActive ? 'text-white' : 'text-gray-400'
                    }`}
                  >
                    <IconComponent size={20} />
                  </motion.div>
                  <span className={`text-sm font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
          
          {/* Progress Line */}
          <div className="relative h-2 bg-muted rounded-full mb-6">
            <motion.div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-eatsy-primary to-orange-400 rounded-full"
              animate={{ width: `${(deliveryStatus / (statusSteps.length - 1)) * 100}%` }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="text-center mt-8 space-y-4"
        >
          <p className="text-muted-foreground">
            📧 We've sent a confirmation email with all the details
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link 
              to="/" 
              className="bg-muted hover:bg-muted/80 text-foreground px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              Back to Home
            </Link>
            <Link 
              to="/orders" 
              className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white px-6 py-3 rounded-xl font-semibold flex items-center transition-colors"
            >
              Track Order <ArrowRight size={16} className="ml-2" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
