import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Trash2, Plus, Minus, ShoppingBag, Check, AlertCircle, MapPin, Edit2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAddress } from '../../context/AddressContext';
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
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-3 border border-gray-100 dark:border-gray-700 hover:shadow-sm transition-all">
      <div className="flex items-center gap-4">
        {/* Product Image */}
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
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
          <h3 className="font-medium text-gray-900 dark:text-white truncate">{item.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">
            #{item.id?.substring(0, 8) || 'N/A'} • Size: 56, Color: Black
          </p>
        </div>

        {/* Price */}
        <div className="text-right mr-4">
          <p className="font-semibold text-gray-900 dark:text-white">₹{item.price?.toFixed(2) || '0.00'}</p>
        </div>

        {/* Quantity Controls */}
        <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-full">
          <button 
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors text-gray-600 dark:text-gray-300"
            aria-label="Decrease quantity"
          >
            <Minus size={14} />
          </button>
          <span className="px-3 py-1 text-sm font-medium min-w-[32px] text-center text-gray-900 dark:text-white">{item.quantity}</span>
          <button 
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-full transition-colors text-gray-600 dark:text-gray-300"
            aria-label="Increase quantity"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Total */}
        <div className="text-right min-w-[80px]">
          <p className="font-semibold text-gray-900 dark:text-white">₹{(item.price * item.quantity).toFixed(2)}</p>
        </div>

        {/* Remove Button */}
        <button
          onClick={() => removeFromCart(item.id)}
          className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          aria-label="Remove item"
        >
          <Trash2 size={16} />
        </button>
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
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const addressesFetched = useRef(false);
  const navigate = useNavigate();

  // Calculate tax and total
  const subtotal = getCartTotal();
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  // Fetch addresses when cart has items (only once)
  useEffect(() => {
    if (cartItems.length > 0 && !addressesFetched.current) {
      console.log('Cart has items, fetching addresses...');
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
    console.log('Address selected:', address);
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
      // Generate a random receipt id
      const receiptId = "rcpt_" + Math.random().toString(36).substring(2, 15);
      
      // Initialize Razorpay options
      const options = {
        key: "rzp_test_FDXSZ76LEo92zE",
        amount: Math.round(total * 100),
        currency: "INR",
        name: "Eatsy",
        description: "Food Order Payment",
        receipt: receiptId,
        handler: async function (response) {
          console.log('Payment successful:', response);
          
          try {
            // Create order after successful payment
            const orderData = {
              orderItems: cartItems.map(item => ({
                name: item.name,
                qty: item.quantity,
                image: item.image,
                price: item.price,
                product: item.id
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
              taxPrice: Math.round(total * 0.05 * 100) / 100,
              shippingPrice: total > 500 ? 0 : 40,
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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors duration-300">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-eatsy-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">SHOPPING CART.</h1>
          <p className="text-gray-600">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart</p>
        </div>

        {/* Payment status notifications */}
        {paymentStatus && (
          <div className={`mb-6 p-4 rounded-lg flex items-center ${
            paymentStatus.success ? 'bg-green-100 text-green-800 border border-green-200' : 
                                   'bg-red-100 text-red-800 border border-red-200'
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
            {/* Left Side - Cart Items */}
            <div className="lg:col-span-2 space-y-6">
              {/* Table Header */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-3 bg-white rounded-lg border border-gray-200 text-sm font-medium text-gray-600 uppercase tracking-wider">
                <div className="col-span-5">PRODUCT</div>
                <div className="col-span-2 text-center">PRICE</div>
                <div className="col-span-2 text-center">QUANTITY</div>
                <div className="col-span-2 text-center">TOTAL</div>
                <div className="col-span-1"></div>
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <CartItem 
                    key={item.id} 
                    item={item} 
                    updateQuantity={updateQuantity} 
                    removeFromCart={removeFromCart} 
                  />
                ))}
              </div>

              {/* Update Cart Button */}
              <div className="flex justify-start">
                <button className="bg-black text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors">
                  Update Cart
                </button>
              </div>

              {/* Continue Shopping */}
              <div className="flex justify-start">
                <Link 
                  to="/" 
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  <ArrowLeft size={16} className="mr-2" />
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* Right Side - Payment Info */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl p-6 sticky top-8 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
                <h2 className="text-xl font-bold mb-6">PAYMENT INFO</h2>
                
                {/* Promo Code Section */}
                <div className="mb-6">
                  <h3 className="font-medium mb-3">Discount / Promo Code</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                    Don't have any code yet? 
                    <span className="text-blue-600 dark:text-blue-400 cursor-pointer hover:underline ml-1">
                      Go to our promotional program
                    </span>
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo Code Here"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="flex-1 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 px-4 py-2 rounded-lg font-medium transition-colors text-white">
                      Apply
                    </button>
                  </div>
                </div>

                {/* Subtotal */}
                <div className="mb-6">
                  <div className="flex justify-between items-center text-lg">
                    <span>Subtotal</span>
                    <span className="font-bold">₹{subtotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Shipping Options */}
                <div className="mb-6">
                  <div className="space-y-3">
                    <label className="flex items-center cursor-pointer">
                      <input 
                        type="radio" 
                        name="shipping" 
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        defaultChecked 
                      />
                      <span className="ml-3 flex-1">Flat rate :</span>
                      <span className="font-bold">₹{subtotal.toFixed(2)}</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input 
                        type="radio" 
                        name="shipping" 
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="ml-3">Free Shipping</span>
                    </label>
                  </div>
                </div>

                {/* Address Section */}
                <div className="mb-6">
                  <h3 className="font-medium mb-3">Address :</h3>
                  {selectedAddress ? (
                    <div className="bg-slate-700 rounded-lg p-3 relative">
                      <p className="text-sm font-medium">{selectedAddress.fullName}</p>
                      <p className="text-sm text-gray-300">
                        {selectedAddress.addressLine1}
                        {selectedAddress.addressLine2 && `, ${selectedAddress.addressLine2}`}
                      </p>
                      <p className="text-sm text-gray-300">
                        {selectedAddress.city}, {selectedAddress.state} {selectedAddress.pincode}
                      </p>
                      <button
                        onClick={() => setShowAddressModal(true)}
                        className="absolute top-2 right-2 p-1 text-gray-300 hover:text-white"
                      >
                        <Edit2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowAddressModal(true)}
                      className="w-full p-3 border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-lg transition-colors text-gray-300 hover:text-white text-sm"
                    >
                      Add Delivery Address
                    </button>
                  )}
                  {selectedAddress && (
                    <button
                      onClick={() => setShowAddressModal(true)}
                      className="text-blue-400 hover:text-blue-300 text-sm mt-2 underline"
                    >
                      Change Address
                    </button>
                  )}
                </div>

                {/* Total */}
                <div className="border-t border-slate-600 pt-4 mb-6">
                  <div className="flex justify-between items-center text-xl">
                    <span className="font-bold">Total</span>
                    <span className="font-bold">₹{total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={handlePayment}
                  disabled={paymentLoading || !selectedAddress}
                  className={`w-full py-3 rounded-lg font-medium transition-all ${
                    paymentLoading || !selectedAddress
                      ? 'bg-gray-600 cursor-not-allowed text-gray-300'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
                  }`}
                >
                  {paymentLoading ? (
                    <span className="flex items-center justify-center">
                      <span className="mr-2 w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Processing...
                    </span>
                  ) : !selectedAddress ? (
                    'Select Address to Continue'
                  ) : (
                    'Checkout'
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl shadow-sm max-w-md mx-auto border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <div className="bg-gray-100 dark:bg-gray-700 inline-flex rounded-full p-6 mb-4 text-gray-400 dark:text-gray-500">
              <ShoppingCart size={48} />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">Your cart is empty</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-sm mx-auto">
              Looks like you haven't added any delicious items to your cart yet. 
              Start exploring our menu to find your favorites!
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center bg-eatsy-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-eatsy-primary/90 transition-colors"
            >
              <ArrowLeft size={18} className="mr-2" />
              Browse Menu
            </Link>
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
    </div>
  );
};

export default Cart;
