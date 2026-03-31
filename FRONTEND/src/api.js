import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Trash2, Plus, Minus, ShoppingBag, Check, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { motion } from 'framer-motion'; // If you have framer-motion installed
import axios from 'axios';

// Helper function to load Razorpay script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

// Add better error handling for API calls
export const validateToken = async (token) => {
  try {
    const response = await axios.get('/api/auth/validate-token', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Token validation error:', error);
    // Don't throw the error, just return null or false
    return { valid: false };
  }
};

const CartItem = ({ item, updateQuantity, removeFromCart }) => {
  return (
    <div className="group p-4 border-b border-border last:border-0 hover:bg-muted/30 transition-colors rounded-md">
      <div className="md:grid md:grid-cols-12 md:gap-4 md:items-center flex flex-wrap">
        <div className="col-span-6 flex items-center gap-4 mb-4 md:mb-0">
          <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden shadow-sm">
            {item.image ? (
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground">
                <ShoppingBag size={24} />
              </div>
            )}
          </div>
          <div>
            <h3 className="font-medium text-lg">{item.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1">
              {item.description?.substring(0, 60) || 'No description'}
            </p>
          </div>
        </div>
        
        <div className="col-span-2 text-center md:text-center mb-4 md:mb-0 flex justify-between md:block">
          <span className="text-sm font-medium md:hidden">Price:</span>
          <span className="font-medium">${item.price?.toFixed(2) || '0.00'}</span>
        </div>
        
        <div className="col-span-2 flex items-center justify-between md:justify-center mb-4 md:mb-0">
          <span className="text-sm font-medium md:hidden">Quantity:</span>
          <div className="flex items-center bg-muted/50 rounded-full">
            <button 
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="p-1.5 rounded-l-full hover:bg-muted transition-colors text-foreground/70 hover:text-foreground"
              aria-label="Decrease quantity"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center font-medium">{item.quantity}</span>
            <button 
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="p-1.5 rounded-r-full hover:bg-muted transition-colors text-foreground/70 hover:text-foreground"
              aria-label="Increase quantity"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
        
        <div className="col-span-2 flex justify-between items-center md:justify-end">
          <span className="text-sm font-medium md:hidden">Subtotal:</span>
          <div className="flex items-center gap-3">
            <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
            <button
              onClick={() => removeFromCart(item.id)}
              className="p-1.5 text-destructive opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 rounded-full"
              aria-label="Remove item"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart, loading } = useCart();
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const navigate = useNavigate();

  // Calculate tax and total
  const subtotal = getCartTotal();
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  // Function to handle payment
  const handlePayment = async () => {
    // Check if cart is empty
    if (cartItems.length === 0) {
      setPaymentStatus({
        success: false,
        message: "Your cart is empty. Please add items before checkout."
      });
      return;
    }

    // Set loading state
    setPaymentLoading(true);
    setPaymentStatus(null);

    // Load Razorpay script
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      setPaymentLoading(false);
      setPaymentStatus({
        success: false,
        message: "Failed to load payment gateway. Please try again later."
      });
      return;
    }

    try {
      // IMPORTANT: In a production environment, order_id should come from your server
      // We'll use a modified approach for the demo that doesn't require order_id
      
      // Generate a random receipt id
      const receiptId = "rcpt_" + Math.random().toString(36).substring(2, 15);
      
      // Initialize Razorpay options - without order_id for demo purposes
      const options = {
        key: "rzp_test_FDXSZ76LEo92zE", // Your test key
        amount: Math.round(total * 100), // Convert to paise and ensure it's an integer
        currency: "INR",
        name: "Eatsy",
        description: "Payment for food order",
        image: "https://example.com/your_logo.png", // Your logo URL
        // Removing order_id as it's causing the 400 error
        // Instead we'll use a receipt ID (doesn't require server verification)
        receipt: receiptId,
        handler: function (response) {
          // Handle successful payment
          setPaymentStatus({
            success: true,
            message: "Payment successful! Your order has been placed.",
            data: response
          });
          
          // Clear cart after successful payment
          clearCart();
          
          // Redirect to order confirmation page after a delay
          setTimeout(() => {
            navigate('/order-confirmation', { 
              state: { 
                orderId: receiptId,
                paymentId: response.razorpay_payment_id 
              } 
            });
          }, 2000);
        },
        prefill: {
          name: "Customer Name",
          email: "customer@example.com",
          contact: "9876543210"
        },
        notes: {
          address: "Customer Address",
          items: JSON.stringify(cartItems.map(item => item.name))
        },
        theme: {
          color: "#FF6B35"
        },
        modal: {
          ondismiss: function() {
            setPaymentLoading(false);
          },
          escape: true,
          animation: true
        }
      };

      // Create and open Razorpay payment form
      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        setPaymentLoading(false);
        setPaymentStatus({
          success: false,
          message: "Payment failed: " + response.error.description
        });
      });
      
      paymentObject.open();
      
    } catch (error) {
      console.error("Payment failed:", error);
      setPaymentStatus({
        success: false,
        message: "Something went wrong. Please try again later."
      });
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-eatsy-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <h1 className="text-3xl font-bold mb-2">Shopping Cart</h1>
      <p className="text-muted-foreground mb-8">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart</p>
      
      {/* Payment status notifications */}
      {paymentStatus && (
        <div className={`mb-6 p-4 rounded-lg flex items-center ${
          paymentStatus.success ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 
                                 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
        }`}>
          {paymentStatus.success ? 
            <Check className="mr-2" size={20} /> : 
            <AlertCircle className="mr-2" size={20} />
          }
          {paymentStatus.message}
        </div>
      )}
      
      {cartItems.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-card rounded-xl shadow-sm overflow-hidden mb-6 divide-y divide-border">
              <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-muted/50">
                <div className="col-span-6 font-medium">Product</div>
                <div className="col-span-2 font-medium text-center">Price</div>
                <div className="col-span-2 font-medium text-center">Quantity</div>
                <div className="col-span-2 font-medium text-right">Subtotal</div>
              </div>
              
              {cartItems.map((item) => (
                <CartItem 
                  key={item.id} 
                  item={item} 
                  updateQuantity={updateQuantity} 
                  removeFromCart={removeFromCart} 
                />
              ))}
            </div>
            
            <Link to="/" className="inline-flex items-center text-eatsy-primary hover:underline mb-8 transition-colors">
              <ArrowLeft size={16} className="mr-2" />
              Continue Shopping
            </Link>
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-card p-6 rounded-xl shadow-sm sticky top-24">
              <h2 className="text-xl font-bold mb-4 pb-4 border-b border-border">Order Summary</h2>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>Free</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (5%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="border-t border-border pt-4 mb-6">
                <div className="flex justify-between text-lg">
                  <span className="font-bold">Total</span>
                  <span className="font-bold">${total.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Including VAT</p>
              </div>
              
              <button
                onClick={handlePayment}
                disabled={paymentLoading}
                className={`w-full btn-primary text-center block py-3 rounded-lg transition-all ${
                  paymentLoading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-md'
                }`}
              >
                {paymentLoading ? (
                  <span className="flex items-center justify-center">
                    <span className="mr-2 w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Processing...
                  </span>
                ) : 'Proceed to Checkout'}
              </button>
              
              <div className="mt-4 text-xs text-center text-muted-foreground">
                <p>Secure payment powered by Razorpay</p>
                <p className="mt-1">We accept: Visa, Mastercard, UPI, Wallets</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-card rounded-xl shadow-sm max-w-md mx-auto">
          <div className="bg-muted/50 inline-flex rounded-full p-6 mb-4 text-eatsy-primary">
            <ShoppingCart size={48} />
          </div>
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            Looks like you haven't added any delicious items to your cart yet. 
            Start exploring our menu to find your favorites!
          </p>
          <Link 
            to="/" 
            className="btn-primary inline-flex items-center px-6 py-3 rounded-full transition-all hover:shadow-md"
          >
            <ArrowLeft size={18} className="mr-2" />
            Browse Menu
          </Link>
        </div>
      )}
    </div>
  );
};

export default Cart;