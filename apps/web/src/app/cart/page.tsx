'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCartStore, CartItem } from '../../stores/useCartStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { 
  Trash2, 
  Plus, 
  Minus, 
  Calendar, 
  ChevronDown, 
  ShieldCheck, 
  Check, 
  Info,
  ChevronRight,
  Gift,
  ArrowRight,
  ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Mock add-ons matching Image 5 Complete your celebration list
const CELEBRATION_ADDONS = [
  { id: 'a5', name: 'Golden Candle Set', price: 149, image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?q=80&w=200&auto=format&fit=crop' },
  { id: 'a6', name: 'Heritage Gift Wrap', price: 80, image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=200&auto=format&fit=crop' },
  { id: 'a7', name: 'Artisan Macarons (4pcs)', price: 450, image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?q=80&w=200&auto=format&fit=crop' }
];

const HERITAGE_SELECTION = [
  {
    id: 'p2',
    name: 'Heritage Osmania Biscuits',
    price: 240,
    image: 'https://images.unsplash.com/photo-1548364538-60b952c308b9?q=80&w=400&auto=format&fit=crop',
    rating: 4.9,
    reviews: 212,
    category: 'cookies',
    tag: 'Since 1954'
  },
  {
    id: 'p8',
    name: 'Bun Maska Classic',
    price: 180,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&auto=format&fit=crop',
    rating: 4.8,
    reviews: 94,
    category: 'savories',
    tag: "Chef's Choice"
  },
  {
    id: 'p9',
    name: 'Fruit Biscuits',
    price: 320,
    image: 'https://images.unsplash.com/photo-1558961317-5f241202db89?q=80&w=400&auto=format&fit=crop',
    rating: 4.9,
    reviews: 185,
    category: 'cookies',
    tag: 'Best Seller'
  },
  {
    id: 'p10',
    name: 'Dark Truffle Cake',
    price: 150,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=400&auto=format&fit=crop',
    rating: 4.9,
    reviews: 310,
    category: 'cakes',
    tag: 'Premium'
  }
];

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, clearCart, addItem, getCartTotal, getCartCount } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [coupon, setCoupon] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [showGiftMessage, setShowGiftMessage] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isUpsellModalOpen, setIsUpsellModalOpen] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState<'birthday' | 'anniversary' | 'festival' | 'congratulatory' | 'others'>('birthday');
  const [selectedUpsells, setSelectedUpsells] = useState<string[]>([]);

  // Celebration Upsells Options Dataset
  const UPSELL_OPTIONS = {
    common: [
      { id: 'a5', name: 'Golden Candle Set', price: 149, image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?q=80&w=200&auto=format&fit=crop' },
      { id: 'a6', name: 'Confetti Blaster & Sparklers', price: 99, image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=200&auto=format&fit=crop' }
    ],
    birthday: [
      { id: 'a7', name: 'Custom Birthday Acrylic Plaque', price: 50, image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=200&auto=format&fit=crop' },
      { id: 'a8', name: 'Heritage Gift Box of Chocolates', price: 599, image: 'https://images.unsplash.com/photo-1549007994-cb92ca8a4a72?q=80&w=200&auto=format&fit=crop' }
    ],
    anniversary: [
      { id: 'a9', name: 'Custom Anniversary Acrylic Plaque', price: 50, image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=200&auto=format&fit=crop' },
      { id: 'a8', name: 'Heritage Gift Box of Chocolates', price: 599, image: 'https://images.unsplash.com/photo-1549007994-cb92ca8a4a72?q=80&w=200&auto=format&fit=crop' }
    ],
    festival: [
      { id: 'a10', name: 'Royal Saffron Sweets Box', price: 699, image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=200&auto=format&fit=crop' },
      { id: 'a11', name: 'Heritage Gift Wrap', price: 80, image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=200&auto=format&fit=crop' }
    ],
    congratulatory: [
      { id: 'a12', name: 'Assorted Parisian Macarons (6pcs)', price: 450, image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?q=80&w=200&auto=format&fit=crop' },
      { id: 'a13', name: 'Premium Congratulatory Card', price: 30, image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=200&auto=format&fit=crop' }
    ],
    others: [
      { id: 'a12', name: 'Assorted Parisian Macarons (6pcs)', price: 450, image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?q=80&w=200&auto=format&fit=crop' },
      { id: 'a14', name: 'Premium Custom Greetings Card', price: 30, image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=200&auto=format&fit=crop' }
    ]
  };

  // Pre-populate cart with Image 5 items if cart is empty, for testing convenience
  useEffect(() => {
    setMounted(true);
    if (items.length === 0) {
      // Belgian Chocolate Cake (1.5kg, Eggless)
      addItem({
        productId: 'p11',
        name: 'Belgian Chocolate Cake',
        price: 1850,
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=300&auto=format&fit=crop',
        quantity: 1,
        flavor: 'Classic Belgian',
        weight: 1.5,
        isEggless: true,
        message: 'Happy Birthday Sahil!'
      });
      // Osmania Biscuits (Box of 20) (Legacy Recipe, 500g, Quantity 2)
      addItem({
        productId: 'p12',
        name: 'Osmania Biscuits (Box of 20)',
        price: 320,
        image: 'https://images.unsplash.com/photo-1548364538-60b952c308b9?q=80&w=300&auto=format&fit=crop',
        quantity: 2,
        flavor: 'Legacy Recipe',
        weight: 0.5,
        isEggless: true,
        message: ''
      });
    }
  }, []);

  const totalCount = mounted ? getCartCount() : 0;
  const subtotal = mounted ? getCartTotal() : 0;

  // Coupon application logic
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    
    const code = coupon.trim().toUpperCase();
    if (code === 'FIRSTORDER' || code === 'DELIGHT10') {
      const discountVal = subtotal * 0.1; // 10% off
      setAppliedDiscount(discountVal);
      setCouponSuccess(`Coupon code applied! You saved 10% (₹${Math.round(discountVal).toLocaleString('en-IN')})`);
    } else {
      setCouponError('Invalid coupon code. Try FIRSTORDER.');
    }
  };

  // Checkout trigger: checks auth then launches celebration upsell modal
  const handleCheckout = () => {
    const { user } = useAuthStore.getState();
    if (!user) {
      router.push('/login?redirect=/cart');
      return;
    }
    setIsUpsellModalOpen(true);
  };

  const toggleUpsellSelection = (itemId: string) => {
    setSelectedUpsells((prev) => 
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const confirmUpsellsAndCheckout = () => {
    setIsCheckingOut(true);
    
    // Add selected upsell items to cart
    const currentUpsellList = [
      ...UPSELL_OPTIONS.common,
      ...UPSELL_OPTIONS[selectedOccasion]
    ];

    const selectedItems = currentUpsellList.filter((item) => selectedUpsells.includes(item.id));

    selectedItems.forEach((addon) => {
      addItem({
        productId: addon.id,
        name: addon.name,
        price: addon.price,
        image: addon.image,
        quantity: 1,
        flavor: 'Standard Addon',
        weight: 0,
        isEggless: false,
        message: ''
      });
    });

    setTimeout(() => {
      setIsCheckingOut(false);
      setIsUpsellModalOpen(false);
      router.push('/checkout');
    }, 1200);
  };

  const handleAddCelebration = (addon: typeof CELEBRATION_ADDONS[0], e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: addon.id,
      name: addon.name,
      price: addon.price,
      image: addon.image,
      quantity: 1,
      flavor: 'Standard',
      weight: 0.1,
      isEggless: false,
      message: ''
    });
  };

  // Delivery Calculations (Over ₹500 is free, else ₹49)
  const deliveryFee = subtotal >= 500 || subtotal === 0 ? 0 : 49;
  // GST Calculations (18%)
  const gstAmount = Math.round((subtotal - appliedDiscount) * 0.18 * 100) / 100;
  // Grand Total Calculations
  const grandTotal = Math.round((subtotal - appliedDiscount + deliveryFee + gstAmount) * 100) / 100;

  // Get tomorrow's date formatted
  const getTomorrowDate = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const handleAddFromHeritage = (product: typeof HERITAGE_SELECTION[0]) => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      flavor: 'Standard',
      weight: 0.5,
      isEggless: false,
      message: ''
    });
  };

  if (mounted && items.length === 0) {
    return (
      <div className="w-full bg-[#FAF7F2] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-12">
          {/* Basket empty card */}
          <div className="bg-white border border-border rounded-3xl p-10 sm:p-16 shadow-sm flex flex-col items-center justify-center space-y-6">
            <div className="h-20 w-20 bg-[#FAF7F2] rounded-full flex items-center justify-center border border-border text-text-secondary animate-pulse">
              <ShoppingBag className="w-10 h-10 stroke-[1.2]" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-serif font-black text-primary-navy">Your basket is feeling light</h2>
              <p className="text-xs text-text-secondary font-sans max-w-md mx-auto leading-relaxed">
                Add some of our freshly baked heritage buns, biscuits, or signature cakes to satisfy your sweet tooth.
              </p>
            </div>

            <Link 
              href="/menu" 
              className="bg-accent-red hover:bg-[#D32F2F] text-white text-xs font-ui font-bold py-3.5 px-8 rounded-full shadow-md shadow-accent-red/20 transition-all active:scale-95 flex items-center gap-2"
            >
              <span>Explore Our Menu</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Chef's Heritage Selection */}
          <div className="space-y-6 text-left">
            <div className="border-b border-border pb-3 flex items-center justify-between">
              <h3 className="text-base font-serif font-bold text-primary-navy">
                Chef's Heritage Selection
              </h3>
              <span className="text-[10px] text-text-secondary font-ui font-semibold">
                FRESHLY BAKED DAILY
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {HERITAGE_SELECTION.map((product) => (
                <div 
                  key={product.id}
                  className="bg-white border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="relative aspect-[4/3] w-full bg-gray-50 border-b border-border">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                    {product.tag && (
                      <span className="absolute top-3 left-3 bg-[#FFF4D6] text-[#6E5700] border border-[#FFE089] text-[9px] font-ui font-bold px-2 py-0.5 rounded-full shadow-sm">
                        {product.tag}
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-1">
                      <h4 className="text-xs font-serif font-bold text-text-primary line-clamp-1">
                        {product.name}
                      </h4>
                      <p className="text-[11px] font-ui font-extrabold text-primary-navy">
                        ₹{product.price}
                      </p>
                    </div>

                    <button
                      onClick={() => handleAddFromHeritage(product)}
                      className="w-full bg-[#FAF7F2] hover:bg-white border border-border text-[10px] font-ui font-bold py-2.5 rounded-full transition-all active:scale-95 text-text-secondary hover:text-primary-navy"
                    >
                      Add to Basket +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAF7F2] pb-16">
      
      {/* HEADER TITLE */}
      <section className="pt-8 pb-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-serif font-black text-primary-navy">Review Your Order</h1>
      </section>

      {/* ESTIMATED DELIVERY CARDS BANNER */}
      <section className="mb-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-border rounded-2xl p-4 flex items-center gap-3 shadow-sm">
          <div className="h-10 w-10 bg-[#FFF4D6] rounded-full flex items-center justify-center text-primary-navy">
            <Calendar className="w-5 h-5 text-[#6E5700]" />
          </div>
          <div>
            <p className="text-[10px] text-text-secondary font-sans font-bold uppercase tracking-wider">Estimated Delivery</p>
            <p className="text-xs font-serif font-bold text-primary-navy">Tomorrow, {getTomorrowDate()}</p>
          </div>
        </div>
      </section>

      {/* DETAILS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Items List & Addons */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Items Container */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
              <h2 className="text-sm font-ui font-extrabold text-primary-navy uppercase tracking-widest border-b border-border pb-3">
                Your Selection
              </h2>

              {mounted && items.length === 0 ? (
                <div className="py-12 text-center flex flex-col items-center justify-center">
                  <Image 
                    src="/logo.png" 
                    alt="Empty Cart" 
                    width={100} 
                    height={30} 
                    className="opacity-25 mb-4 object-contain"
                  />
                  <p className="text-xs text-text-secondary font-sans">Your shopping cart is currently empty.</p>
                  <Link href="/menu" className="mt-4 bg-primary-navy text-white text-xs font-ui font-semibold py-2.5 px-6 rounded-full">
                    Go Back to Shop
                  </Link>
                </div>
              ) : (
                mounted && items.map((item) => (
                  <div key={item.id} className="flex gap-4 py-4 border-b border-border/50 last:border-b-0 items-center justify-between relative group">
                    
                    <div className="flex gap-4 items-center min-w-0 flex-1">
                      {/* Image */}
                      <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 border border-border">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      
                      {/* Info details */}
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-serif font-bold text-text-primary truncate">{item.name}</h3>
                        <p className="text-[10px] text-text-secondary font-sans mt-0.5">
                          {item.weight}kg • {item.isEggless ? 'Eggless' : 'Contains Egg'}
                        </p>
                        {item.message && (
                          <p className="text-[10px] text-primary-navy italic font-sans mt-0.5 truncate border-l border-primary-navy pl-1">
                            "{item.message}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Stepper Count & Prices */}
                    <div className="flex items-center gap-6">
                      
                      {/* Stepper */}
                      <div className="flex items-center border border-border rounded-full bg-[#FAF7F2] px-1.5 py-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-white rounded-full transition-colors text-text-secondary"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-ui font-bold w-6 text-center text-text-primary">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-white rounded-full transition-colors text-text-secondary"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Item Total Price */}
                      <div className="text-right min-w-[70px]">
                        <span className="text-xs sm:text-sm font-ui font-extrabold text-primary-navy">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </div>

                      {/* Remove Trash */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-text-secondary hover:text-accent-red transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                ))
              )}
            </div>

            {/* Complete Your Celebration Addons */}
            <div className="space-y-4">
              <h3 className="text-xs font-ui font-extrabold uppercase tracking-widest text-[#D4AF37]">
                Complete your celebration
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {CELEBRATION_ADDONS.map((addon) => (
                  <div 
                    key={addon.id} 
                    className="bg-white border border-border rounded-2xl p-3 flex flex-col justify-between shadow-sm h-32 relative overflow-hidden"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-border">
                        <Image
                          src={addon.image}
                          alt={addon.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[10px] font-serif font-bold text-text-primary truncate">{addon.name}</h4>
                        <p className="text-[11px] font-ui font-bold text-primary-navy mt-0.5">₹{addon.price}</p>
                      </div>
                    </div>

                    <button
                      onClick={(e) => handleAddCelebration(addon, e)}
                      className="w-full text-center border border-border bg-[#FAF7F2] hover:bg-white text-[10px] font-ui font-semibold py-2 rounded-full transition-all active:scale-95 text-text-secondary hover:text-primary-navy"
                    >
                      Add to Cart
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Pricing Breakdown & Coupons */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Promo Code Input */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
              <h3 className="text-xs font-ui font-extrabold text-primary-navy uppercase tracking-widest">
                Offer Code
              </h3>
              
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter code"
                  className="w-full rounded-2xl border border-border bg-[#FAF7F2] px-4 py-2.5 text-xs font-ui font-semibold uppercase tracking-wider outline-none focus:border-primary-navy focus:bg-white"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold px-6 py-2.5 rounded-full transition-colors"
                >
                  Apply
                </button>
              </form>

              {/* Status messages */}
              {couponError && <p className="text-[10px] text-accent-red font-sans">{couponError}</p>}
              {couponSuccess && <p className="text-[10px] text-green-600 font-sans">{couponSuccess}</p>}
              
              <div className="bg-[#FFF4D6] p-2.5 rounded-xl border border-[#FFE089] text-[10px] text-[#6E5700] font-sans">
                💡 Use coupon code <strong>FIRSTORDER</strong> for 10% off!
              </div>
            </div>

            {/* Price Summary Panel */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-5 shadow-sm">
              <h3 className="text-xs font-ui font-extrabold text-primary-navy uppercase tracking-widest border-b border-border pb-3">
                Order Summary
              </h3>

              <div className="space-y-2.5 text-xs">
                
                {/* Subtotal */}
                <div className="flex justify-between text-text-secondary font-sans">
                  <span>Subtotal ({totalCount} items)</span>
                  <span className="font-semibold text-text-primary">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {/* Coupon Discount */}
                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-[#2D7D46] font-sans font-semibold">
                    <span>Discount (10%)</span>
                    <span>-₹{Math.round(appliedDiscount).toLocaleString('en-IN')}</span>
                  </div>
                )}

                {/* Delivery Fee */}
                <div className="flex justify-between text-text-secondary font-sans">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-text-primary">
                    {deliveryFee === 0 ? (
                      <span className="text-[#2D7D46] font-bold">FREE</span>
                    ) : (
                      `₹${deliveryFee}`
                    )}
                  </span>
                </div>

                {/* GST Tax (18%) */}
                <div className="flex justify-between text-text-secondary font-sans">
                  <span>GST (18%)</span>
                  <span className="font-semibold text-text-primary">₹{gstAmount.toLocaleString('en-IN')}</span>
                </div>

                {/* Grand Total */}
                <div className="border-t border-border pt-4 my-2 flex justify-between text-base font-serif font-black text-primary-navy">
                  <span>Total Amount</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Checkout Trigger */}
              <button
                onClick={handleCheckout}
                disabled={isCheckingOut || subtotal === 0}
                className="w-full bg-accent-red hover:bg-[#D32F2F] text-white text-xs font-ui font-bold py-4 rounded-full transition-all shadow-lg shadow-accent-red/20 flex items-center justify-center gap-2 active:scale-98"
              >
                {isCheckingOut ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* SSL Indicators */}
              <div className="flex items-center justify-center gap-2 text-[10px] text-text-secondary font-sans border-t border-border/50 pt-3.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>SECURE SSL ENCRYPTED CHECKOUT</span>
              </div>
            </div>

            {/* Add a Gift Message accordion drawer */}
            <div className="bg-white border border-border rounded-3xl shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setShowGiftMessage(!showGiftMessage)}
                className="w-full px-6 py-4 flex items-center justify-between text-xs font-ui font-bold text-primary-navy hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[#D4AF37]" />
                  <span>Add a Gift Message</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-text-secondary transition-transform duration-200 ${showGiftMessage ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showGiftMessage && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden bg-[#FAF7F2] border-t border-border"
                  >
                    <div className="p-4 space-y-2">
                      <p className="text-[10px] text-text-secondary font-sans leading-relaxed">
                        We will print this message on a premium card and include it inside the delivery box.
                      </p>
                      <textarea
                        rows={3}
                        placeholder="Type your gift card note here..."
                        className="w-full rounded-xl border border-border bg-white p-3 text-xs font-sans outline-none focus:border-primary-navy"
                        value={giftMessage}
                        onChange={(e) => setGiftMessage(e.target.value)}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>
      </section>

      {/* 4. Celebration Upsell Modal Overlay */}
      <AnimatePresence>
        {isUpsellModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsUpsellModalOpen(false)}
              className="fixed inset-0 bg-black"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[24px] border border-black/5 shadow-2xl max-w-lg w-full p-6 md:p-8 relative z-10 max-h-[90vh] overflow-y-auto text-left"
            >
              <h2 className="text-xl md:text-2xl font-serif font-black text-primary-navy mb-2">
                Celebrate Your Occasion
              </h2>
              <p className="text-xs text-muted-foreground font-sans mb-6">
                Tell us about your celebration and add handcrafted accessories to complete the sweet moment!
              </p>

              {/* Occasion Selection dropdown */}
              <div className="space-y-2 mb-6">
                <label className="block text-xs font-ui font-bold text-primary-navy uppercase tracking-wider">
                  Select Occasion
                </label>
                <select
                  value={selectedOccasion}
                  onChange={(e) => {
                    setSelectedOccasion(e.target.value as any);
                    setSelectedUpsells([]); // reset selected upsells when occasion changes
                  }}
                  className="w-full px-4 py-2.5 text-sm rounded-[16px] bg-[#FAF7F2] border border-transparent focus:border-primary-navy outline-none transition-all font-sans"
                >
                  <option value="birthday">Birthday Celebration 🎂</option>
                  <option value="anniversary">Anniversary Celebration 💖</option>
                  <option value="festival">Festive Occasion 🌟</option>
                  <option value="congratulatory">Congratulatory Event 🎉</option>
                  <option value="others">Others / Gathering 🍰</option>
                </select>
              </div>

              {/* Recommendations grid list */}
              <div className="space-y-4 mb-8">
                <h3 className="text-xs font-ui font-bold text-primary-navy uppercase tracking-wider border-b border-black/5 pb-2">
                  Recommended Accessories & Treats
                </h3>

                <div className="space-y-3">
                  {[
                    ...UPSELL_OPTIONS.common,
                    ...UPSELL_OPTIONS[selectedOccasion]
                  ].map((item) => {
                    const isSelected = selectedUpsells.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => toggleUpsellSelection(item.id)}
                        className={`flex items-center justify-between border p-3.5 rounded-[16px] cursor-pointer transition-all ${
                          isSelected
                            ? 'border-primary-navy bg-[#E8EAF6]/30 font-bold'
                            : 'border-black/5 bg-[#FAF7F2]/40 hover:border-black/10'
                        }`}
                      >
                        <div className="flex gap-3.5 items-center min-w-0">
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-black/5">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="object-cover w-full h-full"
                            />
                          </div>
                          <div className="min-w-0 text-left">
                            <h4 className="font-ui font-semibold text-xs text-primary-navy truncate">{item.name}</h4>
                            <p className="text-[10px] text-muted-foreground font-sans mt-0.5">₹{item.price}</p>
                          </div>
                        </div>

                        {/* Checkbox circle indicator */}
                        <div className={`h-5 w-5 rounded-full flex items-center justify-center border transition-all ${
                          isSelected ? 'bg-primary-navy border-primary-navy text-white' : 'border-black/20 bg-white'
                        }`}>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsUpsellModalOpen(false);
                    router.push('/checkout');
                  }}
                  className="flex-1 py-3 px-5 border border-primary-navy/20 text-primary-navy hover:bg-[#FAF7F2] font-ui font-bold text-xs rounded-full transition-all"
                >
                  Skip Extras
                </button>
                <button
                  type="button"
                  onClick={confirmUpsellsAndCheckout}
                  disabled={isCheckingOut}
                  className="flex-1 py-3 px-5 bg-accent-red hover:bg-[#D32F2F] text-white font-ui font-bold text-xs rounded-full shadow-lg shadow-accent-red/25 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                >
                  {isCheckingOut ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Add & Checkout</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
