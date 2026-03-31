import React, { useState, useEffect, useRef, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Trash2, Plus, Minus, ShoppingBag, Check, AlertCircle, MapPin, Edit2, CreditCard, Banknote, Tag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAddress } from '../../context/AddressContext';
import { ThemeContext } from '../../context/ThemeContext';
import { motion } from 'framer-motion';
import AddressModal from '../address/AddressModal';
import { toast } from 'sonner';
import { api } from '../../lib/api';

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

const CartItem = ({ item, updateQuantity, removeFromCart }) => {
  return (
    <div className="flex items-center py-6 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
      {/* Remove Button */}
      <button
        onClick={() => removeFromCart(item.id)}
        className="p-1 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors mr-4"
        aria-label="Remove item"
      >
        <Trash2 size={16} />
      </button>

      {/* Product Image */}
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden flex-shrink-0 mr-4">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400 dark:text-gray-500">
            <ShoppingBag size={20} />
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-gray-900 dark:text-white mb-1">{item.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          #{item.id?.substring(0, 8) || 'N/A'}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">Size: 56, Color: Black</p>
      </div>

      {/* Price */}
      <div className="text-center mx-8 min-w-[80px]">
        <p className="font-semibold text-gray-900 dark:text-white">₹{item.price?.toFixed(2) || '0.00'}</p>
      </div>

      {/* Quantity Controls */}
      <div className="flex items-center mx-8">
        <button 
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 flex items-center justify-center transition-colors text-gray-600 dark:text-gray-300"
          aria-label="Decrease quantity"
        >
          <Minus size={14} />
        </button>
        <span className="mx-4 text-sm font-medium min-w-[20px] text-center text-gray-900 dark:text-white">{item.quantity}</span>
        <button 
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 flex items-center justify-center transition-colors text-gray-600 dark:text-gray-300"
          aria-label="Increase quantity"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Total */}
      <div className="text-right min-w-[100px]">
        <p className="font-semibold text-gray-900 dark:text-white">₹{(item.price * item.quantity).toFixed(2)}</p>
      </div>
    </div>
  );
};

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart, loading } = useCart();
  const { 
    addresses, 
    selectedAddress, 
    selectAddress, 
    fetchAddresses, 
    loading: addressLoading,
    error: addressError 
  } = useAddress();
  const { isDarkMode } = useContext(ThemeContext);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' or 'cod'
  const [promoCode, setPromoCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const addressesFetched = useRef(false); // Track if addresses have been fetched
  const navigate = useNavigate();

  // Debug: Log theme state
  console.log('Cart component - isDarkMode:', isDarkMode);

  // Dummy coupons data
  const dummyCoupons = [
    {
      id: 'SAVE10',
      code: 'SAVE10',
      description: '10% off on orders above ₹500',
      discount: 10,
      type: 'percentage',
      minOrder: 500,
      maxDiscount: 100
    },
    {
      id: 'WELCOME50',
      code: 'WELCOME50',
      description: 'Flat ₹50 off on first order',
      discount: 50,
      type: 'fixed',
      minOrder: 200,
      maxDiscount: 50
    },
    {
      id: 'FEAST20',
      code: 'FEAST20',
      description: '20% off on orders above ₹800',
      discount: 20,
      type: 'percentage',
      minOrder: 800,
      maxDiscount: 200
    },
    {
      id: 'WEEKEND15',
      code: 'WEEKEND15',
      description: '15% off weekend special',
      discount: 15,
      type: 'percentage',
      minOrder: 300,
      maxDiscount: 150
    },
    {
      id: 'BIGMEAL',
      code: 'BIGMEAL',
      description: 'Flat ₹100 off on orders above ₹1000',
      discount: 100,
      type: 'fixed',
      minOrder: 1000,
      maxDiscount: 100
    },
    {
      id: 'STUDENT25',
      code: 'STUDENT25',
      description: '25% off for students',
      discount: 25,
      type: 'percentage',
      minOrder: 400,
      maxDiscount: 250
    }
  ];

  // Function to get random coupons
  const getRandomCoupons = () => {
    const shuffled = [...dummyCoupons].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3); // Return 3 random coupons
  };

  // Initialize random coupons on component mount
  useEffect(() => {
    setAvailableCoupons(getRandomCoupons());
  }, []);

  // Function to apply coupon
  const applyCoupon = () => {
    if (!promoCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    const coupon = dummyCoupons.find(c => c.code.toLowerCase() === promoCode.toLowerCase());
    
    if (!coupon) {
      setCouponError('Invalid coupon code');
      return;
    }

    if (subtotal < coupon.minOrder) {
      setCouponError(`Minimum order amount is ₹${coupon.minOrder}`);
      return;
    }

    // Check if coupon is already applied
    if (appliedCoupon && appliedCoupon.id === coupon.id) {
      setCouponError('Coupon already applied');
      return;
    }

    setAppliedCoupon(coupon);
    setCouponError('');
    toast.success(`Coupon ${coupon.code} applied successfully!`);
  };

  // Function to remove coupon
  const removeCoupon = () => {
    setAppliedCoupon(null);
    setPromoCode('');
    toast.info('Coupon removed');
  };

  // Function to calculate discount
  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    
    if (appliedCoupon.type === 'percentage') {
      const discount = (subtotal * appliedCoupon.discount) / 100;
      return Math.min(discount, appliedCoupon.maxDiscount);
    } else {
      return appliedCoupon.discount;
    }
  };

  // Calculate tax and total
  const subtotal = getCartTotal();
  const discount = calculateDiscount();
  const discountedSubtotal = subtotal - discount;
  
  // Calculate delivery charges - ₹40 for orders below ₹150
  const deliveryCharges = discountedSubtotal < 150 ? 40 : 0;
  
  const tax = discountedSubtotal * 0.05;
  const total = discountedSubtotal + deliveryCharges + tax;

  // Fetch addresses when cart has items (only once)
  useEffect(() => {
    if (cartItems.length > 0 && !addressesFetched.current) {
      console.log('Cart has items, fetching addresses...'); // Debug log
      addressesFetched.current = true;
      fetchAddresses();
    }
  }, [cartItems.length, fetchAddresses]);

  // Reset the fetch flag when cart becomes empty
  useEffect(() => {
    if (cartItems.length === 0) {
      addressesFetched.current = false;
    }
  }, [cartItems.length]);

  // Debug log for addresses
  useEffect(() => {
    console.log('Addresses updated:', addresses);
    console.log('Selected address:', selectedAddress);
  }, [addresses, selectedAddress]);

  const handleAddressSelect = (address) => {
    console.log('Address selected:', address); // Debug log
    selectAddress(address);
    toast.success('Address selected');
  };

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

    // Check if address is selected
    if (!selectedAddress) {
      toast.error('Please select a delivery address to continue');
      setShowAddressModal(true);
      setPaymentLoading(false);
      return;
    }

    // Set loading state
    setPaymentLoading(true);
    setPaymentStatus(null);

    try {
      // Handle Cash on Delivery
      if (paymentMethod === 'cod') {
        const orderData = {
          orderItems: cartItems.map(item => ({
            dish: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image
          })),
          shippingAddress: {
            address: selectedAddress ? `${selectedAddress.addressLine1}, ${selectedAddress.addressLine2 || ''}` : 'Default Address',
            city: selectedAddress?.city || 'Default City',
            postalCode: selectedAddress?.pincode || '000000',
            country: 'India'
          },
          paymentMethod: 'Cash on Delivery',
          paymentResult: {
            id: 'COD_' + Date.now(),
            status: 'pending',
            update_time: new Date().toISOString(),
            email_address: 'customer@example.com'
          },
          itemsPrice: subtotal,
          couponDiscount: discount,
          appliedCoupon: appliedCoupon ? {
            code: appliedCoupon.code,
            discount: discount,
            type: appliedCoupon.type
          } : null,
          taxPrice: Math.round(tax * 100) / 100,
          shippingPrice: deliveryCharges, // ₹40 for orders below ₹150, free otherwise
          totalPrice: total,
          restaurant: cartItems[0]?.restaurantId || null
        };

        const orderResponse = await api.post('/orders', orderData);
        
        // Clear cart after successful order creation
        clearCart();
        
        setPaymentStatus({
          success: true,
          message: "Order placed successfully! You can pay when the order arrives.",
        });
        
        // Redirect to order tracking page
        setTimeout(() => {
          navigate(`/orders/${orderResponse.data._id}`);
        }, 2000);
        
        setPaymentLoading(false);
        return;
      }

      // Handle Online Payment with Razorpay
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setPaymentLoading(false);
        setPaymentStatus({
          success: false,
          message: "Failed to load payment gateway. Please try again later."
        });
        return;
      }

      // Generate a random receipt id
      const receiptId = "rcpt_" + Math.random().toString(36).substring(2, 15);
      
      // Initialize Razorpay options - without order_id for demo purposes
      const options = {
        key: "rzp_test_FDXSZ76LEo92zE", // Your test key
        amount: Math.round(total * 100), // Convert to paise and ensure it's an integer
        currency: "INR",
        name: "Eatsy",
        description: "Payment for food order",
        image: "https://i.imgur.com/8tZwEgX.png", // Using a reliable image host
        receipt: receiptId,
        handler: async function (response) {
          try {
            // Handle successful payment
            setPaymentStatus({
              success: true,
              message: "Payment successful! Creating your order...",
              data: response
            });
            
            // Create order in database
            const orderData = {
              orderItems: cartItems.map(item => ({
                dish: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image
              })),
              shippingAddress: {
                address: selectedAddress ? `${selectedAddress.addressLine1}, ${selectedAddress.addressLine2 || ''}` : 'Default Address',
                city: selectedAddress?.city || 'Default City',
                postalCode: selectedAddress?.pincode || '000000',
                country: 'India'
              },
              paymentMethod: 'Razorpay',
              paymentResult: {
                id: response.razorpay_payment_id,
                status: 'paid',
                update_time: new Date().toISOString(),
                email_address: 'customer@example.com'
              },
              itemsPrice: subtotal,
              couponDiscount: discount,
              appliedCoupon: appliedCoupon ? {
                code: appliedCoupon.code,
                discount: discount,
                type: appliedCoupon.type
              } : null,
              taxPrice: Math.round(tax * 100) / 100,
              shippingPrice: deliveryCharges, // ₹40 for orders below ₹150, free otherwise
              totalPrice: total,
              restaurant: cartItems[0]?.restaurantId || null
            };

            const orderResponse = await api.post('/orders', orderData);
            
            // Clear cart after successful order creation
            clearCart();
            
            // Update success message
            setPaymentStatus({
              success: true,
              message: "Order created successfully! Redirecting...",
              data: response
            });
            
            // Redirect to order tracking page
            setTimeout(() => {
              navigate(`/orders/${orderResponse.data._id}`);
            }, 2000);
            
          } catch (error) {
            console.error('Order creation failed:', error);
            setPaymentStatus({
              success: false,
              message: "Payment successful but order creation failed. Please contact support."
            });
          }
        },
        prefill: {
          name: selectedAddress?.fullName || "Customer Name",
          email: "customer@example.com",
          contact: selectedAddress?.phoneNumber || "9876543210"
        },
        notes: {
          address: selectedAddress ? `${selectedAddress.addressLine1}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pincode}` : "Customer Address",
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
    <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
      {/* Payment status notifications */}
      {paymentStatus && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg flex items-center shadow-lg ${
          paymentStatus.success ? 'bg-green-100 text-green-800 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' : 
                                 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
        }`}>
          {paymentStatus.success ? 
            <Check className="mr-2" size={20} /> : 
            <AlertCircle className="mr-2" size={20} />
          }
          {paymentStatus.message}
        </div>
      )}
      
      {cartItems.length > 0 ? (
        <div className="flex min-h-screen">
          {/* Left Side - Shopping Cart */}
          <div className="flex-1 p-8 bg-gray-50 dark:bg-gray-800 transition-colors duration-300">
            <div className="max-w-4xl">
              {/* Header */}
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">SHOPPING CART.</h1>
                <Link to="/" className="inline-flex items-center text-eatsy-primary hover:text-eatsy-primary/80 text-sm transition-colors">
                  <ArrowLeft size={16} className="mr-1" />
                  Continue Shopping
                </Link>
              </div>

              {/* Table Headers */}
              <div className="hidden md:grid grid-cols-12 gap-4 pb-4 border-b border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                <div className="col-span-1"></div>
                <div className="col-span-5">PRODUCT</div>
                <div className="col-span-2 text-center">PRICE</div>
                <div className="col-span-2 text-center">QUANTITY</div>
                <div className="col-span-2 text-right">TOTAL</div>
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {cartItems.map((item) => (
                  <CartItem 
                    key={item.id} 
                    item={item} 
                    updateQuantity={updateQuantity} 
                    removeFromCart={removeFromCart} 
                  />
                ))}
              </div>

              {/* Cart Actions */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => clearCart()}
                  className="px-6 py-3 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-full font-medium hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
                >
                  Update Cart
                </button>
                <Link
                  to="/"
                  className="px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-full font-medium hover:border-gray-400 dark:hover:border-gray-500 transition-colors text-center"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>

          {/* Right Side - Payment Info */}
          <div className="w-96 bg-white dark:bg-slate-800 text-gray-900 dark:text-white p-8 transition-colors duration-300 border-l border-gray-200 dark:border-gray-700">
            <div className="sticky top-8">
              <h2 className="text-xl font-bold mb-8">PAYMENT INFO</h2>
              
              {/* Promo Code Section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium mb-4">Discount / Promo Code</h3>
                
                {/* Available Coupons */}
                <div className="mb-4">
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                    Available offers for you:
                  </p>
                  <div className="space-y-2 mb-4">
                    {availableCoupons.map((coupon) => (
                      <div 
                        key={coupon.id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-mono font-bold text-blue-600 dark:text-blue-400">
                              {coupon.code}
                            </span>
                            <span className="text-xs bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded">
                              {coupon.type === 'percentage' ? `${coupon.discount}% OFF` : `₹${coupon.discount} OFF`}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{coupon.description}</p>
                        </div>
                        <button
                          onClick={() => {
                            setPromoCode(coupon.code);
                            applyCoupon();
                          }}
                          disabled={appliedCoupon?.id === coupon.id || subtotal < coupon.minOrder}
                          className={`text-xs px-3 py-1 rounded font-medium transition-colors ${
                            appliedCoupon?.id === coupon.id 
                              ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400 cursor-not-allowed'
                              : subtotal < coupon.minOrder
                              ? 'bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                              : 'bg-blue-500 hover:bg-blue-600 text-white'
                          }`}
                        >
                          {appliedCoupon?.id === coupon.id ? 'Applied' : subtotal < coupon.minOrder ? 'Min ₹' + coupon.minOrder : 'Apply'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                  Don't have any code yet? <span className="text-blue-600 dark:text-blue-400 cursor-pointer">Go to our promotional program</span>
                </p>
                
                {/* Manual Coupon Input */}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="Enter Promo Code"
                        value={promoCode}
                        onChange={(e) => {
                          setPromoCode(e.target.value.toUpperCase());
                          setCouponError('');
                        }}
                        className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {couponError && (
                        <p className="text-red-400 text-xs mt-1">{couponError}</p>
                      )}
                    </div>
                    <button 
                      onClick={applyCoupon}
                      disabled={!promoCode.trim()}
                      className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                        promoCode.trim() 
                          ? 'bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white'
                          : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Apply
                    </button>
                  </div>
                  
                  {/* Applied Coupon Display */}
                  {appliedCoupon && (
                    <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Check size={16} className="text-green-400" />
                        <span className="text-sm font-medium text-green-400">
                          {appliedCoupon.code} Applied
                        </span>
                        <span className="text-xs text-gray-400">
                          (₹{discount.toFixed(2)} discount)
                        </span>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-xs text-red-400 hover:text-red-300 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Summary */}
              <div className="mb-8">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg">Subtotal</span>
                    <span className="text-xl font-bold">₹{subtotal.toFixed(2)}</span>
                  </div>
                  
                  {/* Show discount if applied */}
                  {appliedCoupon && discount > 0 && (
                    <div className="flex justify-between items-center text-green-400">
                      <span className="text-sm">Discount ({appliedCoupon.code})</span>
                      <span className="text-sm font-medium">-₹{discount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  {/* Show delivery charges */}
                  <div className="flex justify-between items-center text-sm">
                    <span className="flex items-center">
                      Delivery Charges
                      {deliveryCharges === 0 && (
                        <span className="ml-2 text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">
                          FREE
                        </span>
                      )}
                      {deliveryCharges > 0 && (
                        <span className="ml-2 text-xs text-gray-400">
                          (Orders below ₹150)
                        </span>
                      )}
                    </span>
                    <span className={deliveryCharges === 0 ? 'text-green-400' : ''}>
                      {deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges.toFixed(2)}`}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center text-sm">
                    <span>Tax (5%)</span>
                    <span>₹{tax.toFixed(2)}</span>
                  </div>
                </div>

                {/* Delivery Information */}
                <div className="mb-6 p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-medium">Delivery Information</span>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {deliveryCharges === 0 
                          ? "🎉 Free delivery on your order!" 
                          : `₹40 delivery charge applies (orders below ₹150)`
                        }
                      </p>
                    </div>
                    <span className={`text-sm font-bold ${deliveryCharges === 0 ? 'text-green-500 dark:text-green-400' : 'text-orange-500 dark:text-orange-400'}`}>
                      {deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`}
                    </span>
                  </div>
                </div>

                {/* Address Section */}
                <div className="mb-6">
                  <h3 className="text-lg font-medium mb-2">Address :</h3>
                  {selectedAddress ? (
                    <div className="text-gray-600 dark:text-gray-300">
                      <p className="font-medium text-gray-900 dark:text-white">{selectedAddress.fullName}</p>
                      <p className="text-sm">
                        {selectedAddress.addressLine1}
                        {selectedAddress.addressLine2 && `, ${selectedAddress.addressLine2}`}
                      </p>
                      <p className="text-sm">
                        {selectedAddress.city}, {selectedAddress.state} {selectedAddress.pincode}
                      </p>
                      <button
                        onClick={() => setShowAddressModal(true)}
                        className="text-blue-600 dark:text-blue-400 hover:underline text-sm mt-2 flex items-center"
                      >
                        <Edit2 size={14} className="mr-1" />
                        Change Address
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowAddressModal(true)}
                      className="text-blue-600 dark:text-blue-400 hover:underline text-sm flex items-center"
                    >
                      <MapPin size={14} className="mr-1" />
                      Select delivery address
                    </button>
                  )}
                </div>

                {/* Total */}
                <div className="pt-4 border-t border-gray-300 dark:border-gray-600">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="mb-6">
                <h3 className="text-lg font-medium mb-4">Payment Method</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="online"
                      name="paymentMethod"
                      value="online"
                      checked={paymentMethod === 'online'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3 text-blue-500"
                    />
                    <label htmlFor="online" className="flex items-center cursor-pointer">
                      <CreditCard size={18} className="mr-2" />
                      Online Payment (Razorpay)
                    </label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="cod"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-3 text-blue-500"
                    />
                    <label htmlFor="cod" className="flex items-center cursor-pointer">
                      <Banknote size={18} className="mr-2" />
                      Cash on Delivery
                    </label>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handlePayment}
                disabled={paymentLoading || !selectedAddress}
                className={`w-full py-4 rounded-lg font-medium text-lg transition-all ${
                  paymentLoading || !selectedAddress 
                    ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed' 
                    : 'bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white hover:shadow-lg'
                }`}
              >
                {paymentLoading ? (
                  <span className="flex items-center justify-center">
                    <span className="mr-2 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Processing...
                  </span>
                ) : !selectedAddress ? (
                  'Select Address First'
                ) : paymentMethod === 'cod' ? (
                  'Place Order (COD)'
                ) : (
                  'Checkout'
                )}
              </button>

              {paymentMethod === 'online' && (
                <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-3">
                  Secure payment powered by Razorpay
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="container mx-auto px-4 py-16">
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm max-w-md mx-auto transition-colors duration-300 border border-gray-200 dark:border-gray-700">
            <div className="bg-gray-100 dark:bg-gray-700 inline-flex rounded-full p-5 mb-4 text-eatsy-primary">
              <ShoppingCart size={40} />
            </div>
            <h2 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Your cart is empty</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-sm mx-auto">
              Looks like you haven't added any delicious items to your cart yet. 
              Start exploring our menu to find your favorites!
            </p>
            <Link 
              to="/" 
              className="bg-eatsy-primary hover:bg-eatsy-primary/90 text-white inline-flex items-center px-5 py-2.5 rounded-full transition-all hover:shadow-md"
            >
              <ArrowLeft size={16} className="mr-2" />
              Browse Menu
            </Link>
          </div>
        </div>
      )}
      
      {/* Address Modal */}
      <AddressModal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        onAddressSelect={handleAddressSelect}
        selectedAddressId={selectedAddress?._id}
      />
    </div>
  );
};

export default Cart;
