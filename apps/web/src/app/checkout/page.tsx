'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../../stores/useCartStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { 
  MapPin, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  CreditCard, 
  Smartphone, 
  Building,
  Check, 
  AlertCircle,
  ArrowRight,
  Info,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SavedAddress {
  id: string;
  name: string;
  street_address: string;
  city: string;
  zip_code: string;
}

// Razorpay checkout options type definition
interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image: string;
  order_id: string;
  handler: (response: any) => void;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes: {
    address: string;
  };
  theme: {
    color: string;
  };
  modal?: {
    ondismiss: () => void;
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items: cartItems, getCartTotal, getCartCount, clearCart } = useCartStore();
  const { user } = useAuthStore();
  
  const [mounted, setMounted] = useState(false);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  
  // Checkout slot selections
  const [selectedDate, setSelectedDate] = useState<string>('Today, 24 Oct');
  const [selectedSlot, setSelectedSlot] = useState<string>('09:00 - 12:00');
  
  // Payment selections
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');
  const [upiId, setUpiId] = useState('');
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [upiError, setUpiError] = useState('');
  const [boxMessage, setBoxMessage] = useState('');

  // Pre-fill box message from cart if any exists
  useEffect(() => {
    if (cartItems.length > 0) {
      const itemWithMessage = cartItems.find((item) => item.message);
      if (itemWithMessage) {
        setBoxMessage(itemWithMessage.message);
      }
    }
  }, [cartItems]);
  
  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  
  // Process states
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [paymentRetries, setPaymentRetries] = useState(0);

  // 1. Mount effect
  useEffect(() => {
    setMounted(true);
  }, []);

  // 2. Auth redirect if not logged in
  useEffect(() => {
    if (mounted && !user) {
      router.push('/login?redirect=/checkout');
    }
  }, [mounted, user, router]);

  // 3. Dynamic Script Loader for Razorpay Checkout SDK and address loader
  useEffect(() => {
    if (!mounted || !user) return;
    
    // Check if script is already loaded
    const scriptExists = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (!scriptExists) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }

    // Fetch saved addresses from backend or use mock defaults
    async function loadAddresses() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const token = useAuthStore.getState().token;
        const headers: Record<string, string> = {
          'x-user-id': user?.id || 'u-rohan'
        };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetch(`${apiUrl}/api/users/addresses`, { headers });
        if (response.ok) {
          const resJson = await response.json();
          if (resJson.success && resJson.data) {
            setAddresses(resJson.data);
            if (resJson.data.length > 0) {
              setSelectedAddressId(resJson.data[0].id);
            }
            return;
          }
        }
      } catch (err) {
        console.warn('API error fetching addresses, loading local defaults.', err);
      }

      // Default mock addresses matching Image 4 wireframe
      const mockAddresses: SavedAddress[] = [
        {
          id: 'a1',
          name: 'Home',
          street_address: '402 Heritage Heights, Banjara Hills, Road No. 12',
          city: 'Hyderabad',
          zip_code: '500034'
        },
        {
          id: 'a2',
          name: 'Office',
          street_address: 'Tech Hub Tower, Level 8, HITEC City',
          city: 'Hyderabad',
          zip_code: '500081'
        }
      ];
      setAddresses(mockAddresses);
      setSelectedAddressId('a1');
    }
    loadAddresses();
  }, [mounted, user]);

  if (mounted && cartItems.length === 0) {
    // If checkout is accessed directly with an empty bag, redirect back to cart
    router.push('/cart');
    return null;
  }

  // Cost calculations
  const subtotal = getCartTotal();
  const deliveryFee = subtotal >= 500 ? 0 : 49;
  const gstAmount = Math.round((subtotal - discountAmount) * 0.18 * 100) / 100;
  const grandTotal = Math.round((subtotal - discountAmount + deliveryFee + gstAmount) * 100) / 100;

  // Coupon trigger handler
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    
    const code = couponCode.trim().toUpperCase();
    if (code === 'FIRSTORDER' || code === 'DELIGHT10') {
      const discountVal = subtotal * 0.1; // 10% off
      setDiscountAmount(discountVal);
      setCouponSuccess(`Promo applied! You saved 10% (₹${Math.round(discountVal).toLocaleString('en-IN')})`);
    } else {
      setCouponError('Invalid promo code. Try FIRSTORDER.');
    }
  };

  // UPI verification mock
  const handleVerifyUpi = (e: React.FormEvent) => {
    e.preventDefault();
    setUpiError('');
    setIsUpiVerified(false);

    if (!upiId || !upiId.includes('@')) {
      setUpiError('Please enter a valid UPI ID (e.g. user@okaxis)');
      return;
    }

    setIsUpiVerified(true);
  };

  // Payment trigger execution handler
  const handlePaymentSubmit = async () => {
    setErrorMsg('');
    setProcessing(true);

    if (!selectedAddressId) {
      setErrorMsg('Please select or add a delivery address.');
      setProcessing(false);
      return;
    }

    if (paymentMethod === 'upi' && !isUpiVerified) {
      setErrorMsg('Please verify your UPI ID before continuing.');
      setProcessing(false);
      return;
    }

    try {
      if (paymentRetries >= 2) {
        setErrorMsg('Maximum payment attempts exceeded. Please try again later or contact support.');
        setProcessing(false);
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const token = useAuthStore.getState().token;
      const userId = user?.id || 'guest';
      
      // 1. Create order order receipt in backend to initiate Razorpay
      const orderHeaders: Record<string, string> = { 
        'Content-Type': 'application/json',
        'x-user-id': userId
      };
      if (token) {
        orderHeaders['Authorization'] = `Bearer ${token}`;
      }

      // COD advance is exactly ₹100; otherwise full grandTotal
      const requestedAmount = paymentMethod === 'cod' ? 100 : grandTotal;

      const orderRes = await fetch(`${apiUrl}/api/checkout/razorpay-order`, {
        method: 'POST',
        headers: orderHeaders,
        body: JSON.stringify({ amount: requestedAmount })
      });

      if (!orderRes.ok) {
        throw new Error('Failed to establish transaction with payment gateway.');
      }

      const orderData = await orderRes.json();
      
      if (!orderData.success) {
        throw new Error(orderData.message || 'Transaction setup failed.');
      }

      const { orderId, key, provider } = orderData;
      
      const orderPayload = {
        addressId: selectedAddressId,
        deliveryDate: selectedDate,
        deliveryTime: selectedSlot,
        cartItems: cartItems,
        subtotal: subtotal,
        discount: discountAmount,
        deliveryFee: deliveryFee,
        gst: gstAmount,
        totalAmount: grandTotal,
        isCod: paymentMethod === 'cod',
        boxMessage: boxMessage
      };

      // 2. Open payment gateway (Razorpay or Simulation mode)
      if (provider === 'razorpay' && typeof window !== 'undefined' && (window as any).Razorpay) {
        const options: RazorpayOptions = {
          key: key,
          amount: requestedAmount * 100, // paise
          currency: 'INR',
          name: 'Midways - For Delightful Sins',
          description: paymentMethod === 'cod' ? 'COD Booking Confirmation' : 'Secure Order Placement',
          image: '/logo.png',
          order_id: orderId,
          handler: async function (response: any) {
            try {
              // Verify payment on the server
              const verifyHeaders: Record<string, string> = { 
                'Content-Type': 'application/json',
                'x-user-id': userId
              };
              if (token) {
                verifyHeaders['Authorization'] = `Bearer ${token}`;
              }

              const verifyRes = await fetch(`${apiUrl}/api/checkout/verify`, {
                method: 'POST',
                headers: verifyHeaders,
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  provider: 'razorpay',
                  orderData: orderPayload
                })
              });

              if (verifyRes.ok) {
                const verifyData = await verifyRes.json();
                if (verifyData.success) {
                  clearCart();
                  router.push(`/tracking/${verifyData.orderId}`);
                } else {
                  router.push('/payment-failed');
                }
              } else {
                router.push('/payment-failed');
              }
            } catch (err) {
              router.push('/payment-failed');
            }
          },
          prefill: {
            name: user?.name || 'Rohan Kumar',
            email: user?.email || 'rohan.kumar@example.com',
            contact: user?.phone || '9876543210'
          },
          notes: {
            address: 'Banjara Hills, Hyderabad'
          },
          theme: {
            color: '#2F2D8F' // primary brand Navy color
          },
          modal: {
            ondismiss: function () {
              setProcessing(false);
            }
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // Mock Gateway Simulation Mode
        setTimeout(async () => {
          try {
            const verifyHeaders: Record<string, string> = { 
              'Content-Type': 'application/json',
              'x-user-id': userId
            };
            if (token) {
              verifyHeaders['Authorization'] = `Bearer ${token}`;
            }

            const verifyRes = await fetch(`${apiUrl}/api/checkout/verify`, {
              method: 'POST',
              headers: verifyHeaders,
              body: JSON.stringify({
                razorpay_order_id: orderId,
                razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(2, 9)}`,
                razorpay_signature: 'mock_signature',
                provider: 'mock',
                orderData: orderPayload
              })
            });

            if (verifyRes.ok) {
              const verifyData = await verifyRes.json();
              if (verifyData.success) {
                clearCart();
                router.push(`/tracking/${verifyData.orderId}`);
              } else {
                router.push('/payment-failed');
              }
            } else {
              router.push('/payment-failed');
            }
          } catch (err) {
            router.push('/payment-failed');
          }
        }, 1500);
      }

    } catch (err: any) {
      setPaymentRetries(prev => prev + 1);
      setErrorMsg(err.message || 'Payment initiation failed. Please try again.');
      setProcessing(false);
    }
  };

  const handleAddNewAddress = () => {
    const customName = prompt('Enter location label (e.g. Home, Office, Gym):');
    if (!customName) return;
    const customStreet = prompt('Enter street address details:');
    if (!customStreet) return;
    
    const newAddress: SavedAddress = {
      id: `addr_custom_${Math.random().toString(36).substring(2, 5)}`,
      name: customName,
      street_address: customStreet,
      city: 'Hyderabad',
      zip_code: '500034'
    };
    
    setAddresses(prev => [...prev, newAddress]);
    setSelectedAddressId(newAddress.id);
  };

  if (!mounted) {
    return (
      <div className="w-full min-h-[60vh] bg-[#FAF7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-navy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAF7F2] pb-20">
      
      {/* Page Header */}
      <section className="pt-8 pb-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-serif font-black text-primary-navy">Complete Your Order</h1>
      </section>

      {/* Main Form Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Checkout Inputs (8 columns) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Error notifications */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3 text-accent-red text-xs font-sans"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Block 1: Delivery Address */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
              <div className="flex justify-between items-center border-b border-border pb-3">
                <h2 className="text-sm font-ui font-extrabold text-primary-navy uppercase tracking-widest flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-primary-navy text-white text-[10px] flex items-center justify-center font-ui font-bold">1</span>
                  Delivery Address
                </h2>
                <button
                  type="button"
                  onClick={handleAddNewAddress}
                  className="text-xs font-ui font-bold text-primary-navy hover:underline"
                >
                  + Add New
                </button>
              </div>

              {/* Address choices grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((address) => {
                  const isSelected = selectedAddressId === address.id;
                  return (
                    <div
                      key={address.id}
                      onClick={() => setSelectedAddressId(address.id)}
                      className={`border rounded-2xl p-4 flex gap-3 cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-primary-navy bg-[#E8EAF6]/30' 
                          : 'border-border hover:border-text-secondary bg-[#FAF7F2]/50'
                      }`}
                    >
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        isSelected ? 'bg-primary-navy text-white' : 'bg-white text-text-secondary border border-border'
                      }`}>
                        {address.name.toLowerCase() === 'home' ? (
                          <MapPin className="w-4 h-4" />
                        ) : (
                          <Building className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-ui font-bold text-text-primary">{address.name}</h4>
                          {isSelected && <span className="text-[8px] bg-primary-navy text-white px-2 py-0.5 rounded-full font-ui font-semibold uppercase">Selected</span>}
                        </div>
                        <p className="text-[10px] sm:text-xs text-text-secondary font-sans leading-relaxed mt-1 line-clamp-2">
                          {address.street_address}, {address.city} - {address.zip_code}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Map Placeholder */}
              <div className="relative h-44 w-full rounded-2xl overflow-hidden bg-gray-100 border border-border shadow-inner">
                {/* Background image map screenshot */}
                <Image
                  src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=600&auto=format&fit=crop"
                  alt="Hyderabad Map Grid"
                  fill
                  className="object-cover opacity-85"
                />
                
                {/* Visual PIN overlay */}
                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                  <div className="h-10 w-10 bg-accent-red/20 rounded-full flex items-center justify-center animate-ping-slow">
                    <MapPin className="w-6 h-6 text-accent-red fill-accent-red" />
                  </div>
                  <span className="bg-dark-surface/80 backdrop-blur-sm text-white text-[8px] px-2 py-0.5 rounded mt-1 font-ui font-bold">
                    MAP DATA V2.1
                  </span>
                </div>

                {/* Precise pin button */}
                <button
                  type="button"
                  onClick={() => alert('Map interface triggered. Drag the map pin to select your home coordinates precisely.')}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-primary-navy hover:bg-[#1E1B6B] text-white text-[10px] font-ui font-bold py-2 px-5 rounded-full transition-all active:scale-95 shadow-md flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>PIN PRECISE LOCATION</span>
                </button>
              </div>
            </div>

            {/* Block 2: Delivery Slot */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-ui font-extrabold text-primary-navy uppercase tracking-widest flex items-center gap-2 border-b border-border pb-3">
                <span className="h-6 w-6 rounded-full bg-primary-navy text-white text-[10px] flex items-center justify-center font-ui font-bold">2</span>
                Delivery Slot
              </h2>

              {/* Date slots row */}
              <div className="space-y-3">
                <span className="text-[10px] text-text-secondary font-ui font-extrabold uppercase tracking-wider block">
                  Select Delivery Date
                </span>
                
                <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                  {['Today, 24 Oct', 'Fri, 25 Oct', 'Sat, 26 Oct', 'Sun, 27 Oct'].map((date) => {
                    const isSelected = selectedDate === date;
                    return (
                      <button
                        key={date}
                        type="button"
                        onClick={() => setSelectedDate(date)}
                        className={`flex-shrink-0 px-5 py-2.5 rounded-full text-xs font-ui font-semibold transition-all ${
                          isSelected
                            ? 'bg-primary-navy text-white shadow-sm'
                            : 'border border-border bg-[#FAF7F2]/50 text-text-secondary hover:border-text-secondary'
                        }`}
                      >
                        {date}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time slots row */}
              <div className="space-y-3 pt-2">
                <span className="text-[10px] text-text-secondary font-ui font-extrabold uppercase tracking-wider block">
                  Select Time Slot
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { slot: '09:00 - 12:00', label: 'Morning Delivery' },
                    { slot: '13:00 - 16:00', label: 'Afternoon Delivery' },
                    { slot: '18:00 - 21:00', label: 'Evening Delivery' }
                  ].map((time) => {
                    const isSelected = selectedSlot === time.slot;
                    return (
                      <button
                        key={time.slot}
                        type="button"
                        onClick={() => setSelectedSlot(time.slot)}
                        className={`border rounded-2xl p-3 text-center flex flex-col justify-center items-center gap-1 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#FFE089] bg-warm-yellow text-primary-navy font-bold'
                            : 'border-border bg-[#FAF7F2]/50 text-text-secondary hover:border-text-secondary'
                        }`}
                      >
                        <Clock className="w-4 h-4 text-primary-navy" />
                        <span className="text-xs font-ui font-bold block">{time.slot}</span>
                        <span className={`text-[9px] font-sans ${isSelected ? 'text-primary-navy/70' : 'text-text-secondary/70'}`}>{time.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Block 2.5: Custom Cake Box Inscription / Message */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm text-left">
              <h2 className="text-sm font-ui font-extrabold text-primary-navy uppercase tracking-widest flex items-center gap-2 border-b border-border pb-3">
                <span className="h-6 w-6 rounded-full bg-primary-navy text-white text-[10px] flex items-center justify-center font-ui font-bold">2.5</span>
                Cake Box Message
              </h2>

              <div className="space-y-3">
                <label className="block text-xs font-ui font-semibold text-muted-foreground">
                  Inscribe a Message on the Cake / Cake Box
                </label>
                <input
                  type="text"
                  placeholder="e.g. Happy Birthday Sahil! or Congratulations! (Max 40 chars)"
                  maxLength={40}
                  className="w-full px-4 py-2.5 text-xs rounded-xl bg-[#FAF7F2] border border-border focus:border-primary-navy outline-none transition-all font-sans"
                  value={boxMessage}
                  onChange={(e) => setBoxMessage(e.target.value)}
                />
                <p className="text-[9px] text-text-secondary font-sans leading-relaxed">
                  Leave empty if no message is needed. This message applies to bakes and cupcakes custom order covers.
                </p>
              </div>
            </div>

            {/* Block 3: Payment Method */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-ui font-extrabold text-primary-navy uppercase tracking-widest flex items-center gap-2 border-b border-border pb-3">
                <span className="h-6 w-6 rounded-full bg-primary-navy text-white text-[10px] flex items-center justify-center font-ui font-bold">3</span>
                Payment Method
              </h2>

              <div className="space-y-3">
                
                {/* Method Option: UPI */}
                <div className={`border rounded-2xl p-4 space-y-3 transition-all ${
                  paymentMethod === 'upi' ? 'border-primary-navy bg-[#E8EAF6]/30' : 'border-border'
                }`}>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_opt"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="accent-primary-navy h-4 w-4"
                    />
                    <div className="flex items-center justify-between flex-grow">
                      <span className="text-xs font-ui font-bold text-text-primary">UPI (GPay, PhonePe, Paytm)</span>
                      <Smartphone className="w-4 h-4 text-text-secondary" />
                    </div>
                  </label>

                  <AnimatePresence>
                    {paymentMethod === 'upi' && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-[#FAF7F2] border border-border rounded-xl p-3.5 space-y-2 mt-2"
                      >
                        <p className="text-[10px] text-text-secondary font-sans leading-relaxed">
                          Enter your virtual payment address to complete the simulated checkout.
                        </p>
                        
                        <form onSubmit={handleVerifyUpi} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="username@bank"
                            className="flex-1 rounded-xl border border-border bg-white px-3.5 py-2 text-xs font-ui outline-none focus:border-primary-navy focus:bg-white"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                          />
                          <button
                            type="submit"
                            className="bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold px-4 py-2 rounded-xl transition-colors"
                          >
                            Verify
                          </button>
                        </form>
                        
                        {upiError && <p className="text-[9px] text-accent-red font-sans">{upiError}</p>}
                        {isUpiVerified && (
                          <p className="text-[9px] text-green-600 font-sans flex items-center gap-1 font-bold">
                            <Check className="w-3.5 h-3.5" />
                            <span>VPA Verified Successfully! Ready to checkout.</span>
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Method Option: Card */}
                <div className={`border rounded-2xl p-4 transition-all ${
                  paymentMethod === 'card' ? 'border-primary-navy bg-[#E8EAF6]/30' : 'border-border'
                }`}>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_opt"
                      checked={paymentMethod === 'card'}
                      onChange={() => setPaymentMethod('card')}
                      className="accent-primary-navy h-4 w-4"
                    />
                    <div className="flex items-center justify-between flex-grow">
                      <span className="text-xs font-ui font-bold text-text-primary">Credit / Debit Cards</span>
                      <CreditCard className="w-4 h-4 text-text-secondary" />
                    </div>
                  </label>
                </div>

                {/* Method Option: Net Banking */}
                <div className={`border rounded-2xl p-4 transition-all ${
                  paymentMethod === 'netbanking' ? 'border-primary-navy bg-[#E8EAF6]/30' : 'border-border'
                }`}>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_opt"
                      checked={paymentMethod === 'netbanking'}
                      onChange={() => setPaymentMethod('netbanking')}
                      className="accent-primary-navy h-4 w-4"
                    />
                    <div className="flex items-center justify-between flex-grow">
                      <span className="text-xs font-ui font-bold text-text-primary">Net Banking</span>
                      <Globe className="w-4 h-4 text-text-secondary" />
                    </div>
                  </label>
                </div>

                {/* Method Option: Cash on Delivery (COD) with ₹100 advance */}
                <div className={`border rounded-2xl p-4 transition-all ${
                  paymentMethod === 'cod' ? 'border-primary-navy bg-[#E8EAF6]/30' : 'border-border'
                }`}>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_opt"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-primary-navy h-4 w-4"
                    />
                    <div className="flex items-center justify-between flex-grow">
                      <div>
                        <span className="text-xs font-ui font-bold text-text-primary block">Cash on Delivery (COD)</span>
                        <span className="text-[10px] text-text-secondary font-sans mt-0.5 block">Requires ₹100 confirmation advance online</span>
                      </div>
                      <span className="text-xs font-ui font-bold text-accent-red">₹100 Advance</span>
                    </div>
                  </label>
                  
                  <AnimatePresence>
                    {paymentMethod === 'cod' && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-white border border-[#FFE089]/60 rounded-xl p-4 mt-3 space-y-4"
                      >
                        <div className="bg-[#FFF4D6]/50 p-3 rounded-lg border border-[#FFE089]/40">
                          <p className="text-[11px] leading-relaxed font-sans font-medium text-primary-navy">
                            ⚠️ <strong>Confirmation Required:</strong> To avoid fake orders, an advance of <strong>₹100</strong> is needed now. Balance of <strong>₹{(grandTotal - 100).toLocaleString('en-IN')}</strong> will be collected on delivery.
                          </p>
                        </div>

                        <div className="flex flex-col md:flex-row gap-4 items-center">
                          {/* QR Code Simulation */}
                          <div className="w-32 h-32 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center justify-center p-2 shrink-0 relative overflow-hidden group">
                            <Image src="/logo.png" alt="QR Logo" width={24} height={24} className="absolute opacity-20 z-0 grayscale" />
                            <div className="w-full h-full border-2 border-dashed border-gray-300 rounded flex items-center justify-center z-10 relative bg-white/50 backdrop-blur-[1px]">
                              <Smartphone className="w-8 h-8 text-secondary-container" />
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FFE089]/20 to-transparent -translate-y-full group-hover:animate-[scan_2s_ease-in-out_infinite]" />
                          </div>

                          <div className="flex-1 space-y-3 w-full">
                            <div className="flex items-center gap-2">
                              <span className="bg-primary-navy text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Universal UPI</span>
                              <span className="text-xs text-gray-500 font-medium">Scan with any app</span>
                            </div>
                            <p className="text-sm font-bold text-gray-800">Scan to pay exactly ₹100</p>
                            
                            <div className="flex items-center gap-2">
                              <div className="flex-1 relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">UPI ID</span>
                                <input 
                                  type="text" 
                                  placeholder="or enter upi@bank" 
                                  value={upiId}
                                  onChange={(e) => setUpiId(e.target.value)}
                                  className="w-full pl-12 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-secondary-container"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </div>

              {/* Secure payment tags row */}
              <div className="pt-4 border-t border-border/50 flex flex-wrap gap-4 items-center justify-center text-[10px] text-text-secondary font-sans uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  SSL Secure Payment
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  Norton Secured
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  PCI-DSS Compliant
                </span>
              </div>
            </div>

          </div>

          {/* Right Column: Order Summary & Checkout Action (4 columns) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Promo Code Input Card */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-3 shadow-sm">
              <span className="text-[10px] text-text-secondary font-ui font-extrabold uppercase tracking-widest block">
                Promo Code
              </span>
              
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code"
                  className="flex-1 rounded-2xl border border-border bg-[#FAF7F2] px-4 py-2.5 text-xs font-ui font-semibold uppercase tracking-wider outline-none focus:border-primary-navy focus:bg-white"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold px-5 py-2.5 rounded-full transition-colors"
                >
                  Apply
                </button>
              </form>

              {couponError && <p className="text-[10px] text-accent-red font-sans">{couponError}</p>}
              {couponSuccess && <p className="text-[10px] text-green-600 font-sans">{couponSuccess}</p>}
            </div>

            {/* Price Summary Panel */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-5 shadow-sm">
              <h3 className="text-sm font-ui font-extrabold text-primary-navy uppercase tracking-widest border-b border-border pb-3">
                Order Summary
              </h3>

              {/* Items List */}
              <div className="space-y-3.5 max-h-48 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-3 items-center justify-between text-xs">
                    <div className="flex gap-2.5 items-center min-w-0 flex-1">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-border">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-serif font-bold text-text-primary truncate">{item.name}</h4>
                        <p className="text-[9px] text-text-secondary font-sans mt-0.5">Qty: {item.quantity} • {item.weight}kg</p>
                      </div>
                    </div>
                    
                    <span className="font-ui font-bold text-primary-navy flex-shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Pricing breakdown */}
              <div className="border-t border-border/60 pt-4 space-y-2.5 text-xs">
                
                <div className="flex justify-between text-text-secondary font-sans">
                  <span>Subtotal ({getCartCount()} items)</span>
                  <span className="font-semibold text-text-primary">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#2D7D46] font-sans font-semibold">
                    <span>Discount</span>
                    <span>-₹{Math.round(discountAmount).toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-text-secondary font-sans">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-text-primary">
                    {deliveryFee === 0 ? <span className="text-[#2D7D46] font-bold">FREE</span> : `₹${deliveryFee}`}
                  </span>
                </div>

                <div className="flex justify-between text-text-secondary font-sans">
                  <span>GST (18%)</span>
                  <span className="font-semibold text-text-primary">₹{gstAmount.toLocaleString('en-IN')}</span>
                </div>

                <div className="border-t border-border pt-4 my-2 flex justify-between text-base font-serif font-black text-primary-navy">
                  <span>Total Amount</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>

                {paymentMethod === 'cod' && (
                  <div className="bg-[#FFF4D6] p-3.5 rounded-xl border border-[#FFE089]/60 text-[11px] space-y-1 text-primary-navy font-sans">
                    <div className="flex justify-between font-bold">
                      <span>Online Advance (Now)</span>
                      <span>₹100</span>
                    </div>
                    <div className="flex justify-between text-accent-red font-black">
                      <span>COD Due on Delivery</span>
                      <span>₹{(grandTotal - 100).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm and Pay CTA button */}
              <button
                onClick={handlePaymentSubmit}
                disabled={processing}
                className="w-full bg-accent-red hover:bg-[#D32F2F] text-white text-xs font-ui font-bold py-4 rounded-xl transition-all shadow-lg shadow-accent-red/20 flex items-center justify-center gap-2 active:scale-98"
              >
                {processing ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Confirm and Pay</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-[10px] text-text-secondary font-sans text-center leading-relaxed">
                By clicking "Confirm and Pay", you agree to Midways Bakery's <span className="underline cursor-pointer text-primary-navy font-semibold">Terms of Service</span> and <span className="underline cursor-pointer text-primary-navy font-semibold">Shipping Policy</span>.
              </p>
            </div>

            {/* Freshness guarantee badge */}
            <div className="bg-[#FFF4D6]/70 border border-[#FFE089]/60 rounded-3xl p-5 flex gap-3.5 items-start">
              <div className="h-8 w-8 rounded-full bg-warm-yellow flex-shrink-0 flex items-center justify-center text-primary-navy">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-[10px] font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                  Midways Freshness Guarantee
                </h4>
                <p className="text-[10px] text-text-secondary font-sans leading-relaxed">
                  Your order is baked fresh just hours before delivery to guarantee a delicious taste. Crafted with Hyderabad legacy since 1953.
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
