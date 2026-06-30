'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useCartStore } from '../../stores/useCartStore';
import { 
  Check, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  Instagram, 
  Award, 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  ShoppingBag,
  MessageCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  rating: number;
  reviews: number;
  category: string;
  tag?: string;
}

// Fallback seed data in case API is offline
const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Signature Ganache',
    description: 'Belgian dark chocolate perfection.',
    price: 1250,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 120,
    category: 'cakes'
  },
  {
    id: 'p2',
    name: 'Sea Salt Cookies',
    description: 'Pack of 6 buttery melts.',
    price: 450,
    image: 'https://images.unsplash.com/photo-1558961317-5f241202db89?q=80&w=500&auto=format&fit=crop',
    rating: 4.8,
    reviews: 85,
    category: 'cookies',
    tag: 'HERITAGE'
  },
  {
    id: 'p3',
    name: 'Royale Hamper',
    description: 'Ultimate heritage collection.',
    price: 3400,
    image: 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?q=80&w=500&auto=format&fit=crop',
    rating: 5.0,
    reviews: 42,
    category: 'gifts'
  },
  {
    id: 'p4',
    name: 'Red Velvet Bliss',
    description: 'Classic cream cheese swirl.',
    price: 1100,
    image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?q=80&w=500&auto=format&fit=crop',
    rating: 4.7,
    reviews: 215,
    category: 'cakes'
  },
  {
    id: 'p5',
    name: 'Summer Berry Tart',
    description: 'Fresh Mahabaleshwar berries.',
    price: 220,
    image: 'https://images.unsplash.com/photo-1519869325930-281384150729?q=80&w=500&auto=format&fit=crop',
    rating: 4.9,
    reviews: 64,
    category: 'cakes'
  }
];

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const { addItem } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [orderCode, setOrderCode] = useState('');
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(true);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  
  const carouselRef = useRef<HTMLDivElement>(null);

  // Get total and delivery slot details from URL search parameters
  const totalPaid = searchParams.get('total') ? parseInt(searchParams.get('total') || '0', 10) : 2450;
  
  // Calculate Sweet Points (approx 5% of order value, e.g. ₹2450 -> 120 points)
  const sweetPointsEarned = Math.round(totalPaid * 0.05);

  useEffect(() => {
    setMounted(true);
    
    // Generate static order code once on load
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    setOrderCode(`#MW-${randomDigits}-HYD`);

    // Fetch dynamic products catalog for the "Future Favorites" carousel
    async function loadRecommendations() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const response = await fetch(`${apiUrl}/api/products`);
        if (response.ok) {
          const resJson = await response.json();
          if (resJson.success && resJson.data) {
            // Pick a subset of items for recommendations
            setRecommendations(resJson.data.slice(0, 6));
            return;
          }
        }
        // Fallback to local if fetch successful but invalid structure
        setRecommendations(FALLBACK_PRODUCTS);
      } catch (err) {
        console.warn('API connection failed for success recommendations, falling back to seed data.', err);
        setRecommendations(FALLBACK_PRODUCTS);
      } finally {
        setLoadingRecs(false);
      }
    }
    loadRecommendations();
  }, [searchParams]);

  // Tomorrow's date helper
  const getTomorrowDate = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  // Carousel navigation scroll
  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = 320;
      carouselRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Quick add recommended product to cart
  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      flavor: 'Classic',
      weight: 1.0,
      isEggless: product.tag === 'EGGLESS',
      message: ''
    });

    setAddedProductId(product.id);
    setTimeout(() => {
      setAddedProductId(null);
    }, 1500);
  };

  if (!mounted) {
    return (
      <div className="w-full min-h-[60vh] bg-[#FAF7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-navy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Pre-filled sharing message details
  const whatsappShareText = encodeURIComponent(`I just treated myself to some heavenly delights from Midways Bakery! My order ${orderCode} is on its way. Highly recommend trying their Signature Ganache! 🍰✨`);
  const whatsappShareUrl = `https://wa.me/?text=${whatsappShareText}`;
  const instagramShareUrl = `https://instagram.com/midwaysbakery`;

  return (
    <div className="w-full bg-[#FAF7F2] pb-20 relative overflow-hidden">
      
      {/* Decorative Floating Confetti Elements */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-12 left-1/4 w-3 h-3 bg-warm-yellow rounded-full opacity-60 animate-bounce-slow" />
        <div className="absolute top-20 right-1/4 w-2 h-4 bg-accent-red rotate-45 opacity-55 animate-pulse" />
        <div className="absolute top-36 left-10 w-4 h-2 bg-primary-navy -rotate-12 opacity-40" />
        <div className="absolute top-48 right-12 w-3 h-3 bg-premium-gold rounded-full opacity-50" />
        <div className="absolute top-[350px] left-[15%] w-2.5 h-2.5 bg-accent-red rounded-full opacity-45" />
        <div className="absolute top-[400px] right-[10%] w-4 h-4 bg-warm-yellow rotate-12 opacity-50" />
      </div>

      <div className="max-w-4xl mx-auto px-4 pt-12 relative z-10">
        
        {/* CELEBRATORY CHECKMARK HEADER */}
        <div className="flex flex-col items-center text-center mb-8">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="w-20 h-20 bg-[#EAFDF0] border-2 border-[#A7F3D0] text-[#10B981] rounded-full flex items-center justify-center shadow-md mb-6 relative animate-bounce-slow"
          >
            <Check className="w-10 h-10 stroke-[3]" />
          </motion.div>
          
          <h1 className="text-3xl md:text-4xl font-serif font-black text-primary-navy tracking-tight mb-2">
            A Sweet Success!
          </h1>
          <p className="text-xs md:text-sm text-text-secondary font-sans max-w-md leading-relaxed">
            Your order has been accepted and is being prepared with love. Prepare your tastebuds for delightful sins!
          </p>
        </div>

        {/* ORDER DETAILS BOX */}
        <div className="bg-white border border-border rounded-lg p-6 text-center max-w-md mx-auto shadow-sm mb-10">
          <div className="border-b border-border/50 pb-4 mb-4">
            <span className="text-[9px] text-[#888888] font-ui font-extrabold uppercase tracking-widest block mb-1">
              Your Order Number
            </span>
            <span className="text-2xl font-ui font-black text-primary-navy tracking-wide select-all">
              {orderCode}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2 text-xs text-text-secondary font-sans">
              <Calendar className="w-4 h-4 text-[#D4AF37]" />
              <span>Delivery Scheduled: <strong>Tomorrow, {getTomorrowDate()}</strong></span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-text-secondary font-sans">
              <MapPin className="w-4 h-4 text-accent-red" />
              <span>Fulfillment: Standard Home Delivery</span>
            </div>
            <div className="pt-2 border-t border-border/50 mt-3 flex justify-between items-center text-xs px-2">
              <span className="text-text-secondary">Amount Paid</span>
              <span className="font-ui font-extrabold text-primary-navy">₹{totalPaid.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* NAVIGATION CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14 max-w-md mx-auto">
          <button 
            type="button"
            onClick={() => alert(`Tracking details loaded for order ${orderCode}. Our delivery hero is on the way!`)}
            className="w-full bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold py-3.5 px-8 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-98"
          >
            <span>Track My Order</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <Link 
            href="/menu"
            className="w-full border border-primary-navy text-primary-navy hover:bg-primary-navy/5 text-xs font-ui font-bold py-3.5 px-8 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-98 text-center"
          >
            <span>Back to Menu</span>
          </Link>
        </div>

        {/* DOUBLE PROMO CARD ROW */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          
          {/* Left Card: Sweet Points */}
          <div className="bg-[#FFF4D6] border border-[#FFE089] rounded-lg p-6 relative overflow-hidden flex flex-col justify-between h-48 group hover:shadow-md transition-all">
            <div className="absolute -right-8 -top-8 w-24 h-24 bg-[#FFF0BD] rounded-full flex items-center justify-center opacity-40 group-hover:scale-110 transition-transform duration-300 pointer-events-none">
              <Award className="w-10 h-10 text-[#D4AF37] stroke-[1.5]" />
            </div>
            
            <div className="relative z-10">
              <span className="text-[9px] font-ui font-extrabold uppercase tracking-widest text-[#6E5700] bg-[#FFF0BD] px-2.5 py-1 rounded-full inline-block mb-3">
                Sweet Points Earned
              </span>
              <h3 className="text-xl font-serif font-black text-primary-navy mb-1">
                +{sweetPointsEarned} Points Added!
              </h3>
              <p className="text-xs text-[#574500] font-sans leading-relaxed">
                You've unlocked tasty rewards. Redeem these points on your next checkout for delicious discounts.
              </p>
            </div>

            <button
              onClick={() => alert(`Your Sweet Points wallet contains ${sweetPointsEarned + 240} points. Keep ordering to claim free cookies!`)}
              className="text-xs font-ui font-bold text-primary-navy flex items-center gap-1 hover:underline relative z-10"
            >
              <span>View My Rewards Wallet</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right Card: Social Share */}
          <div className="bg-primary-navy border border-primary-navy rounded-lg p-6 relative overflow-hidden flex flex-col justify-between h-48 group hover:shadow-md transition-all">
            <div className="absolute -right-8 -top-8 w-24 h-24 bg-[#3B399B] rounded-full flex items-center justify-center opacity-45 group-hover:scale-110 transition-transform duration-300 pointer-events-none">
              <Instagram className="w-10 h-10 text-white stroke-[1.5]" />
            </div>

            <div className="relative z-10">
              <span className="text-[9px] font-ui font-extrabold uppercase tracking-widest text-[#9C9CFF] bg-[#3B399B] px-2.5 py-1 rounded-full inline-block mb-3">
                Share the Joy
              </span>
              <h3 className="text-xl font-serif font-bold text-white mb-1">
                Share Delightful Moments
              </h3>
              <p className="text-xs text-[#E2DFFF]/80 font-sans leading-relaxed">
                Share a slice of happiness on Instagram or WhatsApp and tag us for a <strong>Free Cookie</strong> on your next visit!
              </p>
            </div>

            <div className="flex gap-4 relative z-10">
              <a 
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-ui font-bold text-white flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20ba59] py-1.5 px-4 rounded-full transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-white text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
              
              <a 
                href={instagramShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-ui font-bold text-primary-navy flex items-center gap-1.5 bg-warm-yellow hover:bg-[#FFD54F] py-1.5 px-4 rounded-full transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Instagram</span>
              </a>
            </div>
          </div>

        </div>

        {/* FUTURE FAVORITES RECOMMENDATIONS SLIDER */}
        <div className="border-t border-border/60 pt-12">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-serif font-black text-primary-navy">
                Future Favorites
              </h2>
              <p className="text-xs text-text-secondary font-sans mt-0.5">
                Loved by cake connoisseurs in Hyderabad. Hand-picked just for you.
              </p>
            </div>
            
            {/* Navigation buttons */}
            <div className="flex gap-2.5">
              <button 
                onClick={() => scrollCarousel('left')}
                className="p-2 border border-border bg-white hover:bg-[#FAF7F2] rounded-full shadow-sm text-text-primary transition-all active:scale-90"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => scrollCarousel('right')}
                className="p-2 border border-border bg-white hover:bg-[#FAF7F2] rounded-full shadow-sm text-text-primary transition-all active:scale-90"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loadingRecs ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white border border-border rounded-lg h-72 animate-pulse" />
              ))}
            </div>
          ) : (
            <div 
              ref={carouselRef}
              className="flex gap-6 overflow-x-auto scrollbar-none snap-x snap-mandatory pb-4 scroll-smooth"
            >
              {recommendations.map((product) => (
                <div 
                  key={product.id}
                  className="w-[280px] md:w-[290px] flex-shrink-0 snap-start bg-white rounded-lg border border-border shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden relative group"
                >
                  {/* Flush top image */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50 flex-shrink-0">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 250px"
                      className="object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                    {product.tag && (
                      <span className={`absolute top-3 left-3 px-2 py-0.5 rounded-full text-[8px] font-ui font-extrabold uppercase shadow-sm ${
                        product.tag === 'EGGLESS' 
                          ? 'bg-red-50 text-accent-red border border-red-100' 
                          : 'bg-primary-navy text-white'
                      }`}>
                        {product.tag}
                      </span>
                    )}
                  </div>

                  {/* Details card content */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Rating */}
                      <div className="flex items-center gap-1 mb-1">
                        <Star className="w-3.5 h-3.5 text-warm-yellow fill-warm-yellow" />
                        <span className="text-[10px] font-ui font-extrabold text-primary-navy">
                          {product.rating}
                        </span>
                        <span className="text-[9px] text-text-secondary font-sans">
                          ({product.reviews})
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-serif font-bold text-text-primary truncate">
                        {product.name}
                      </h4>
                      <p className="text-[11px] text-text-secondary font-sans line-clamp-2 mt-0.5 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
                      <span className="text-xs font-ui font-extrabold text-primary-navy">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>

                      <button
                        onClick={(e) => handleQuickAdd(product, e)}
                        className={`h-8 px-3.5 rounded-xl text-[10px] font-ui font-bold flex items-center justify-center gap-1 transition-all ${
                          addedProductId === product.id 
                            ? 'bg-[#22C55E] text-white' 
                            : 'bg-accent-red hover:bg-[#D32F2F] text-white shadow-sm'
                        }`}
                      >
                        {addedProductId === product.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <>
                            <ShoppingBag className="w-3 h-3" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="w-full min-h-[60vh] bg-[#FAF7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-navy border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  );
}
