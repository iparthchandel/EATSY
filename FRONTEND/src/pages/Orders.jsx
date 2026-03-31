import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Package, 
  Clock, 
  CheckCircle, 
  ArrowRight, 
  Filter,
  Calendar,
  Star,
  MapPin
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders/myorders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'preparing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'out_for_delivery': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <Package size={16} />;
      case 'preparing': return <Clock size={16} />;
      case 'out_for_delivery': return <MapPin size={16} />;
      case 'delivered': return <CheckCircle size={16} />;
      default: return <Package size={16} />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-GB'),
      time: date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    };
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    return order.orderStatus === filter;
  });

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-eatsy-primary/5">
      <div className="container mx-auto max-w-6xl px-4 py-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-foreground mb-2">My Orders</h1>
          <p className="text-muted-foreground text-lg">Track and manage your food orders</p>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-4 mb-8"
        >
          {[
            { key: 'all', label: 'All Orders' },
            { key: 'confirmed', label: 'Confirmed' },
            { key: 'preparing', label: 'Preparing' },
            { key: 'out_for_delivery', label: 'Out for Delivery' },
            { key: 'delivered', label: 'Delivered' }
          ].map((tab) => (
            <motion.button
              key={tab.key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFilter(tab.key)}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                filter === tab.key 
                  ? 'bg-eatsy-primary text-white shadow-lg' 
                  : 'bg-card hover:bg-muted/50 text-muted-foreground hover:text-foreground border'
              }`}
            >
              {tab.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Package size={64} className="mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No orders found</h3>
            <p className="text-muted-foreground mb-6">
              {filter === 'all' ? "You haven't placed any orders yet." : `No orders with status "${filter}".`}
            </p>
            <Link 
              to="/" 
              className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white px-6 py-3 rounded-xl font-medium transition-colors"
            >
              Start Ordering
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order, index) => {
              const orderDateTime = formatDate(order.createdAt);
              
              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl shadow-lg p-6 border hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    
                    {/* Order Info */}
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-eatsy-primary/10 rounded-xl flex items-center justify-center">
                          <Package size={24} className="text-eatsy-primary" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold">
                            Order #{order._id.slice(-8).toUpperCase()}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <div className="flex items-center space-x-1">
                              <Calendar size={14} />
                              <span>{orderDateTime.date}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock size={14} />
                              <span>{orderDateTime.time}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Order Items Preview */}
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="flex -space-x-2">
                          {order.orderItems.slice(0, 3).map((item, idx) => (
                            <img
                              key={idx}
                              src={item.image || '/placeholder.svg'}
                              alt={item.name}
                              className="w-10 h-10 rounded-full object-cover border-2 border-background"
                            />
                          ))}
                          {order.orderItems.length > 3 && (
                            <div className="w-10 h-10 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium">
                              +{order.orderItems.length - 3}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">
                            {order.orderItems.length} item{order.orderItems.length > 1 ? 's' : ''}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {order.orderItems[0].name}
                            {order.orderItems.length > 1 && ` +${order.orderItems.length - 1} more`}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Status and Actions */}
                    <div className="lg:text-right">
                      <div className="flex items-center justify-between lg:justify-end lg:flex-col lg:items-end space-y-4">
                        <div className="flex items-center space-x-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(order.orderStatus)}`}>
                            {getStatusIcon(order.orderStatus)}
                            <span>{order.orderStatus.replace('_', ' ').toUpperCase()}</span>
                          </span>
                        </div>
                        
                        <div className="lg:text-right">
                          <p className="text-2xl font-bold text-eatsy-primary">₹{order.totalPrice}</p>
                          {order.deliveryPartner && (
                            <p className="text-sm text-muted-foreground">
                              Delivered by {order.deliveryPartner.name}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex space-x-3">
                          <Link
                            to={`/orders/${order._id}`}
                            className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
                          >
                            <span>Track Order</span>
                            <ArrowRight size={16} />
                          </Link>
                          
                          {order.orderStatus === 'delivered' && (
                            <button className="bg-muted hover:bg-muted/80 text-foreground px-4 py-2 rounded-lg font-medium transition-colors">
                              <Star size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
