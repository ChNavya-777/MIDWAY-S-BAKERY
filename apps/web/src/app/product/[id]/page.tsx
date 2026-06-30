'use client';

import React, { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../../../stores/useCartStore';
import { 
  Star, 
  ChevronRight, 
  Plus, 
  Minus, 
  Calendar, 
  Clock, 
  Award, 
  ShieldCheck, 
  ChevronLeft,
  Check,
  ShoppingBag
} from 'lucide-react';
import { motion } from 'framer-motion';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviews: number;
  category: string;
  tag?: string;
  isEgglessAvailable?: boolean;
  availableWeights?: number[];
  availableFlavors?: string[];
  serves?: string;
  prepTime?: string;
  sweetness?: string;
}

interface Addon {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

const FALLBACK_PRODUCT: Product = {
  id: 'p11',
  name: 'Premium Belgian Chocolate Cake',
  description: 'Our signature Belgian Chocolate Cake is crafted with 70% dark single-origin Cacao Barry chocolate. Each layer is infused with a whisper of Madagascan vanilla and layered with a silken ganache that has been a MIDWAYS secret for three generations.',
  price: 1499,
  originalPrice: 1850,
  image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=650&auto=format&fit=crop',
  rating: 4.9,
  reviews: 128,
  category: 'cakes',
  tag: 'Heritage Recipe',
  isEgglessAvailable: true,
  availableWeights: [0.5, 1, 2],
  availableFlavors: ['Classic Belgian', 'Hazelnut Praline', 'Salted Caramel'],
  serves: '6-8 People',
  prepTime: '4 Hours',
  sweetness: 'Balanced'
};

const FALLBACK_ADDONS: Addon[] = [
  { id: 'a1', name: 'Celebration Candles', price: 199, image: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?q=80&w=200&auto=format&fit=crop', category: 'candles' },
  { id: 'a2', name: 'Gold Party Poppers', price: 350, image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=200&auto=format&fit=crop', category: 'poppers' },
  { id: 'a3', name: 'Sparkling White Grape', price: 899, image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?q=80&w=200&auto=format&fit=crop', category: 'drinks' },
  { id: 'a4', name: 'Midnight Lily Bouquet', price: 1200, image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?q=80&w=200&auto=format&fit=crop', category: 'flowers' }
];

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { addItem } = useCartStore();
  const [product, setProduct] = useState<Product>(FALLBACK_PRODUCT);
  const [addons, setAddons] = useState<Addon[]>(FALLBACK_ADDONS);
  const [loading, setLoading] = useState(true);

  // Customizer selections
  const [selectedWeight, setSelectedWeight] = useState(0.5);
  const [isEggless, setIsEggless] = useState(false);
  const [selectedFlavor, setSelectedFlavor] = useState('Classic Belgian');
  const [message, setMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('Evening (6pm - 9pm)');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState('');
  const [addedMessage, setAddedMessage] = useState(false);
  
  // Track added addons
  const [addedAddons, setAddedAddons] = useState<string[]>([]);

  // Fetch product from Express backend
  useEffect(() => {
    async function loadProductDetails() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const response = await fetch(`${apiUrl}/api/products/${resolvedParams.id}`);
        if (response.ok) {
          const resJson = await response.json();
          if (resJson.success && resJson.data) {
            setProduct(resJson.data.product);
            setAddons(resJson.data.addons.slice(0, 4));
            setActiveImage(resJson.data.product.image);
            if (resJson.data.product.availableWeights?.length) {
              setSelectedWeight(resJson.data.product.availableWeights[0]);
            }
            if (resJson.data.product.availableFlavors?.length) {
              setSelectedFlavor(resJson.data.product.availableFlavors[0]);
            }
          }
        }
      } catch (err) {
        console.warn('API connection failed, falling back to local client seed data.', err);
        // If dynamic ID was osmania biscuits, load biscuits fallback details
        if (resolvedParams.id === 'p12') {
          const biscuitsData: Product = {
            id: 'p12',
            name: 'Osmania Biscuits (Box of 20)',
            description: 'Hyderabad\'s classic Osmania Biscuits, baked fresh with real butter and a touch of salt. Crisp, delicious tea companion.',
            price: 320,
            image: 'https://images.unsplash.com/photo-1548364538-60b952c308b9?q=80&w=500&auto=format&fit=crop',
            rating: 4.8,
            reviews: 95,
            category: 'cookies',
            tag: 'Legacy Recipe',
            serves: '4-5 People',
            prepTime: '2 Hours',
            sweetness: 'Slightly Salty'
          };
          setProduct(biscuitsData);
          setActiveImage(biscuitsData.image);
        } else {
          setProduct(FALLBACK_PRODUCT);
          setActiveImage(FALLBACK_PRODUCT.image);
        }
        setAddons(FALLBACK_ADDONS);
      } finally {
        setLoading(false);
      }
    }
    loadProductDetails();
  }, [resolvedParams.id]);

  const handleAddAddon = (addon: Addon, e: React.MouseEvent) => {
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
      message: '',
    });
    setAddedAddons([...addedAddons, addon.id]);
    setTimeout(() => {
      setAddedAddons(prev => prev.filter(id => id !== addon.id));
    }, 2000);
  };

  const handleAddToCart = () => {
    // Add item to cart store
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: quantity,
      flavor: product.availableFlavors ? selectedFlavor : 'Standard',
      weight: product.availableWeights ? selectedWeight : 0.5,
      isEggless: isEggless,
      message: message,
      deliveryDate: deliveryDate,
      deliveryTime: deliveryTime
    });

    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
      router.push('/cart');
    }, 1200);
  };

  const subImages = [
    product.image,
    'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=500&auto=format&fit=crop', // inner cut
    'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=500&auto=format&fit=crop'  // garnish close up
  ];

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 flex items-center justify-center min-h-[500px]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary-navy border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-text-secondary font-sans">Preparing gourmet details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAF7F2] pb-32">
      
      {/* 1. BREADCRUMBS (Exactly like Image 4) */}
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-2 text-xs font-ui text-text-secondary">
        <Link href="/" className="hover:text-primary-navy transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/menu" className="hover:text-primary-navy transition-colors capitalize">{product.category}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-primary-navy font-bold truncate">{product.name}</span>
      </nav>

      {/* 2. MAIN DETAILS LAYOUT */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          
          {/* Left Column: Gallery + Baker Notes */}
          <div className="space-y-6">
            
            {/* Active Image */}
            <div className="relative aspect-square w-full rounded-3xl overflow-hidden shadow-md border border-border bg-white">
              <Image
                src={activeImage || product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 500px"
                className="object-cover"
              />
              <span className="absolute top-4 left-4 bg-warm-yellow text-primary-navy px-3 py-1.5 rounded-full text-[9px] font-ui font-bold shadow-sm uppercase tracking-wider">
                Heritage Recipe
              </span>
            </div>

            {/* Gallery Thumbnails */}
            <div className="grid grid-cols-3 gap-4">
              {subImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`relative aspect-square w-full rounded-2xl overflow-hidden border bg-white transition-all ${
                    activeImage === img ? 'border-primary-navy ring-2 ring-primary-navy/20 scale-98' : 'border-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.name} view ${i}`}
                    fill
                    sizes="(max-width: 768px) 33vw, 150px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Master Baker's Notes Card */}
            <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
              <h3 className="text-xs font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                Master Baker's Notes
              </h3>
              <p className="text-xs leading-relaxed text-text-secondary font-sans">
                {product.description}
              </p>
              
              {/* Note Grid */}
              <div className="grid grid-cols-3 gap-2 border-t border-border pt-4 text-center">
                <div className="space-y-0.5">
                  <p className="text-[10px] text-text-secondary font-sans uppercase font-medium">Serves</p>
                  <p className="text-xs font-serif font-bold text-primary-navy">{product.serves || '4-6 People'}</p>
                </div>
                <div className="space-y-0.5 border-x border-border">
                  <p className="text-[10px] text-text-secondary font-sans uppercase font-medium">Prep</p>
                  <p className="text-xs font-serif font-bold text-primary-navy">{product.prepTime || '3 Hours'}</p>
                </div>
                <div className="space-y-0.5">
                  <p className="text-[10px] text-text-secondary font-sans uppercase font-medium">Sweetness</p>
                  <p className="text-xs font-serif font-bold text-primary-navy">{product.sweetness || 'Balanced'}</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Customizers Form */}
          <div className="space-y-6 lg:pl-4">
            
            {/* Title & Review */}
            <div className="space-y-2">
              <h1 className="text-3xl font-serif font-bold text-primary-navy">{product.name}</h1>
              <div className="flex items-center gap-1">
                <div className="flex text-warm-yellow">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-warm-yellow" />
                  ))}
                </div>
                <span className="text-xs font-ui font-semibold text-text-primary ml-1">
                  {product.rating}
                </span>
                <span className="text-xs text-text-secondary font-sans">
                  ({product.reviews} Reviews)
                </span>
              </div>
            </div>

            {/* Price section */}
            <div className="flex items-center gap-3">
              <span className="text-3xl font-ui font-black text-primary-navy">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-lg font-ui text-text-secondary line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="bg-red-50 text-accent-red font-ui font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-red-100 uppercase tracking-wide">
                    20% OFF
                  </span>
                </>
              )}
            </div>

            {/* Customizations Wrapper */}
            <div className="space-y-5 border-t border-border pt-6">
              
              {/* Select Weight */}
              {product.availableWeights && (
                <div className="space-y-2.5">
                  <label className="text-xs font-ui font-bold text-text-primary uppercase tracking-wider">
                    Select Weight
                  </label>
                  <div className="flex items-center gap-2">
                    {product.availableWeights.map((w) => (
                      <button
                        key={w}
                        onClick={() => setSelectedWeight(w)}
                        className={`px-5 py-2.5 rounded-full text-xs font-ui font-semibold transition-all border ${
                          selectedWeight === w
                            ? 'bg-primary-navy text-white border-primary-navy shadow-sm'
                            : 'bg-white text-text-secondary border-border hover:bg-gray-100'
                        }`}
                      >
                        {w === 2 ? '2kg+' : `${w}kg`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dietary Preference (Sliding Toggle style) */}
              {product.isEgglessAvailable && (
                <div className="space-y-2.5">
                  <label className="text-xs font-ui font-bold text-text-primary uppercase tracking-wider">
                    Dietary Preference
                  </label>
                  <div className="grid grid-cols-2 bg-white/70 p-1 rounded-full border border-border max-w-xs">
                    <button
                      onClick={() => setIsEggless(true)}
                      className={`py-2 text-xs font-ui font-semibold rounded-full transition-all ${
                        isEggless
                          ? 'bg-[#E8F5E9] text-[#2D7D46] shadow-sm font-bold'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      🌱 Eggless
                    </button>
                    <button
                      onClick={() => setIsEggless(false)}
                      className={`py-2 text-xs font-ui font-semibold rounded-full transition-all ${
                        !isEggless
                          ? 'bg-primary-navy/5 text-primary-navy shadow-sm font-semibold'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      Contains Egg
                    </button>
                  </div>
                </div>
              )}

              {/* Flavor Accent */}
              {product.availableFlavors && (
                <div className="space-y-2.5">
                  <label className="text-xs font-ui font-bold text-text-primary uppercase tracking-wider">
                    Flavor Accent
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.availableFlavors.map((f) => (
                      <button
                        key={f}
                        onClick={() => setSelectedFlavor(f)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-ui font-semibold transition-all border ${
                          selectedFlavor === f
                            ? 'bg-white border-primary-navy text-primary-navy font-bold ring-2 ring-primary-navy/5'
                            : 'bg-[#FAF7F2] text-text-secondary border-border hover:bg-gray-100'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message on Cake */}
              {product.category === 'cakes' && (
                <div className="space-y-2">
                  <label className="text-xs font-ui font-bold text-text-primary uppercase tracking-wider">
                    Message on Cake
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    placeholder="e.g. Happy Birthday Sahil!"
                    className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 px-4 text-xs font-sans outline-none focus:border-primary-navy focus:bg-white transition-all"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
              )}

              {/* Delivery Scheduling */}
              <div className="space-y-2.5">
                <label className="text-xs font-ui font-bold text-text-primary uppercase tracking-wider">
                  Delivery Scheduling
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Date Input */}
                  <div className="relative flex items-center">
                    <Calendar className="absolute left-4 w-4 h-4 text-text-secondary pointer-events-none" />
                    <input
                      type="date"
                      className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-12 pr-4 text-xs font-sans outline-none focus:border-primary-navy focus:bg-white transition-all cursor-pointer"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      required
                    />
                  </div>

                  {/* Time slot Dropdown */}
                  <div className="relative flex items-center">
                    <Clock className="absolute left-4 w-4 h-4 text-text-secondary pointer-events-none" />
                    <select
                      className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-12 pr-4 text-xs font-sans outline-none focus:border-primary-navy focus:bg-white transition-all cursor-pointer appearance-none"
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                    >
                      <option>Morning (9am - 12pm)</option>
                      <option>Afternoon (12pm - 4pm)</option>
                      <option>Evening (6pm - 9pm)</option>
                      <option>Midnight (11pm - 12am)</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>

            {/* Brand trust highlighted badges */}
            <div className="grid grid-cols-3 gap-2 border-t border-border pt-6">
              <div className="flex items-center gap-2 text-text-secondary">
                <Award className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
                <span className="text-[10px] font-ui font-semibold">Premium Quality</span>
              </div>
              <div className="flex items-center gap-2 text-text-secondary">
                <Award className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
                <span className="text-[10px] font-ui font-semibold">Since 1954</span>
              </div>
              <div className="flex items-center gap-2 text-text-secondary">
                <ShieldCheck className="w-4 h-4 text-primary-navy flex-shrink-0" />
                <span className="text-[10px] font-ui font-semibold">Secure Delivery</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. ADDONS SECTION (Make it a celebration) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 border-t border-border mt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[9px] font-ui font-extrabold uppercase tracking-widest text-[#D4AF37]">Complete your order</span>
            <h2 className="text-xl font-serif font-bold text-primary-navy mt-0.5">Make it a Celebration</h2>
          </div>
          <Link href="/menu?category=gifts" className="text-xs font-ui font-semibold text-primary-navy hover:underline">
            View All Add-ons
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {addons.map((addon) => {
            const isAddonAdded = addedAddons.includes(addon.id);
            return (
              <div 
                key={addon.id}
                className="bg-white border border-border rounded-2xl p-3 flex gap-3 items-center shadow-sm relative overflow-hidden group"
              >
                <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-border">
                  <Image
                    src={addon.image}
                    alt={addon.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 pr-6">
                  <h4 className="text-[11px] font-serif font-bold text-text-primary truncate">{addon.name}</h4>
                  <p className="text-xs font-ui font-bold text-primary-navy mt-0.5">₹{addon.price}</p>
                </div>

                <button
                  onClick={(e) => handleAddAddon(addon, e)}
                  className={`absolute right-3 p-1.5 rounded-full transition-all border ${
                    isAddonAdded 
                      ? 'bg-[#22C55E] text-white border-[#22C55E]' 
                      : 'bg-[#FAF7F2] border-border text-text-secondary hover:text-primary-navy hover:bg-white'
                  }`}
                >
                  {isAddonAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. PERSISTENT STICKY BOTTOM ACTIONS BAR (Image 4 bottom footer bar) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-border py-4 px-4 sm:px-6 shadow-2xl flex items-center justify-between pb-safe-bottom">
        <div className="mx-auto max-w-7xl w-full flex items-center justify-between gap-4">
          
          {/* Price & quantity selector */}
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-[9px] uppercase tracking-wider text-text-secondary font-sans font-bold">Total Price</span>
              <span className="text-xl font-ui font-black text-primary-navy">
                ₹{(product.price * quantity).toLocaleString('en-IN')}
              </span>
            </div>

            {/* Stepper counter */}
            <div className="flex items-center border border-border rounded-full bg-[#FAF7F2] px-2 py-1.5">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-1 hover:bg-white rounded-full transition-colors text-text-secondary"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-ui font-extrabold w-8 text-center text-text-primary">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="p-1 hover:bg-white rounded-full transition-colors text-text-secondary"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Add to cart action button */}
          <button
            onClick={handleAddToCart}
            disabled={addedMessage}
            className={`w-48 sm:w-64 h-12 rounded-full text-xs font-ui font-bold text-white shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all ${
              addedMessage 
                ? 'bg-[#22C55E] shadow-[#22C55E]/20' 
                : 'bg-accent-red hover:bg-[#D32F2F] shadow-accent-red/20'
            }`}
          >
            {addedMessage ? (
              <>
                <Check className="w-4 h-4" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </>
            )}
          </button>

        </div>
      </div>

    </div>
  );
}
