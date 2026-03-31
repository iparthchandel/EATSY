const Order = require('../models/Order');
const User = require('../models/User');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      paymentResult,
      taxPrice,
      shippingPrice,
      totalPrice,
      restaurant
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // Create estimated delivery time (1 minute from now)
    const estimatedDeliveryTime = new Date();
    estimatedDeliveryTime.setMinutes(estimatedDeliveryTime.getMinutes() + 1);

    const order = new Order({
      user: req.user.id,
      orderItems,
      shippingAddress,
      paymentMethod,
      paymentResult,
      taxPrice,
      shippingPrice,
      totalPrice,
      isPaid: true,
      paidAt: Date.now(),
      orderStatus: 'confirmed',
      estimatedDeliveryTime,
      restaurant
    });

    const createdOrder = await order.save();
    
    // Start the automatic status progression (1 minute total delivery)
    setTimeout(async () => {
      try {
        await Order.findByIdAndUpdate(createdOrder._id, { orderStatus: 'preparing' });
      } catch (error) {
        console.error('Error updating order to preparing:', error);
      }
    }, 15000); // 15 seconds - preparing
    
    setTimeout(async () => {
      try {
        // Assign delivery partner and update to out_for_delivery
        const deliveryPartners = [
          {
            id: "1",
            name: "Rajesh Kumar",
            rating: 4.8,
            phone: "+91 98765 43210",
            vehicle: "bike",
            image: "https://i.pravatar.cc/150?img=10"
          },
          {
            id: "2",
            name: "Priya Sharma",
            rating: 4.9,
            phone: "+91 87654 32109",
            vehicle: "car",
            image: "https://i.pravatar.cc/150?img=25"
          },
          {
            id: "3",
            name: "Mohammad Ali",
            rating: 4.7,
            phone: "+91 76543 21098",
            vehicle: "bike",
            image: "https://i.pravatar.cc/150?img=30"
          }
        ];
        
        const randomPartner = deliveryPartners[Math.floor(Math.random() * deliveryPartners.length)];
        
        await Order.findByIdAndUpdate(createdOrder._id, {
          orderStatus: 'out_for_delivery',
          deliveryPartner: randomPartner
        });
      } catch (error) {
        console.error('Error updating order to out_for_delivery:', error);
      }
    }, 30000); // 30 seconds - out for delivery with partner
    
    setTimeout(async () => {
      try {
        await Order.findByIdAndUpdate(createdOrder._id, {
          orderStatus: 'delivered',
          deliveredAt: new Date()
        });
      } catch (error) {
        console.error('Error updating order to delivered:', error);
      }
    }, 60000); // 60 seconds - delivered
    
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('restaurant', 'name image')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('restaurant', 'name image address phone');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if the order belongs to the user (unless admin)
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, deliveryPartner } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.orderStatus = status;
    
    if (deliveryPartner) {
      order.deliveryPartner = deliveryPartner;
    }
    
    if (status === 'delivered') {
      order.deliveredAt = Date.now();
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Assign delivery partner
// @route   PUT /api/orders/:id/assign-partner
// @access  Private
exports.assignDeliveryPartner = async (req, res) => {
  try {
    const { deliveryPartner } = req.body;
    
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.deliveryPartner = deliveryPartner;
    order.orderStatus = 'out_for_delivery';

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error('Assign delivery partner error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
