'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useWishlistStore } from '../../stores/useWishlistStore';
import { useCartStore } from '../../stores/useCartStore';
import { 
  Heart, 
  ShoppingBag, 
  Trash2, 
  Check,
  Star,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
  weightText?: string;
}

// Full Sprint 2 Wishlist catalog matching the wireframe cards
const WISHLIST_CATALOG_PRODUCTS: Product[] = [
  {
    id: 'p2', // matches mockDb seed
    name: 'Heritage Osmania',
    description: 'Crisp, sweet, and salt-layered biscuits baked using our secret 1953 legacy recipe.',
    price: 240,
    image: 'https://images.unsplash.com/photo-1548364538-60b952c308b9?q=80&w=400&auto=format&fit=crop',
    rating: 4.9,
    reviews: 212,
    category: 'cookies',
    tag: 'Since 1954',
    weightText: '400g'
  },
  {
    id: 'p8',
    name: 'Bun Maska Classic',
    description: 'Soft sweet bun loaded with rich homemade butter and clotted cream. Best served with hot Chai.',
    price: 180,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&auto=format&fit=crop',
    rating: 4.8,
    reviews: 94,
    category: 'savories',
    tag: "Chef's Choice",
    weightText: 'Set of 2'
  },
  {
    id: 'p9',
    name: 'Fruit Biscuits',
    description: 'Hyderabad specialty dry fruit biscuits loaded with candied cherries and cashew chunks.',
    price: 320,
    image: 'https://images.unsplash.com/photo-1558961317-5f241202db89?q=80&w=400&auto=format&fit=crop',
    rating: 4.9,
    reviews: 185,
    category: 'cookies',
    tag: 'Best Seller',
    weightText: '500g'
  },
  {
    id: 'p10',
    name: 'Dark Truffle Cake',
    description: 'Layers of moist dark chocolate sponge and Belgian dark chocolate ganache icing.',
    price: 150,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=400&auto=format&fit=crop',
    rating: 4.9,
    reviews: 310,
    category: 'cakes',
    tag: 'Premium',
    weightText: 'Slice'
  }
];

export default function WishlistPage() {
  const { items: wishlistIds, toggleWishlist, fetchWishlist } = useWishlistStore();
  const { addItem } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [addedItemIds, setAddedItemIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Initialize wishlist and fetch from server
  useEffect(() => {
    setMounted(true);
    
    async function loadData() {
      // 1. Fetch wishlist IDs from API
      await fetchWishlist();
      
      // 2. Fetch full catalog from backend or fallback
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const response = await fetch(`${apiUrl}/api/products`);
        if (response.ok) {
          const resJson = await response.json();
          if (resJson.success && resJson.data) {
            // Merge backend products with wishlist-specific properties
            const merged = resJson.data.map((p: any) => {
              const wishlistProp = WISHLIST_CATALOG_PRODUCTS.find(wp => wp.id === p.id);
              return {
                ...p,
                tag: wishlistProp?.tag || p.tag || '',
                weightText: wishlistProp?.weightText || '1.0kg'
              };
            });
            setCatalog(merged);
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.warn('API error fetching wishlist catalog, loading local defaults.', err);
      }
      
      // Fallback
      setCatalog(WISHLIST_CATALOG_PRODUCTS);
      setLoading(false);
    }
    
    loadData();
  }, []);

  // Pre-populate wishlist locally for testing convenience if it's completely empty on mount
  useEffect(() => {
    if (mounted && wishlistIds.length === 0) {
      // Add all 4 wireframe items
      WISHLIST_CATALOG_PRODUCTS.forEach(p => {
        // Toggle if not exists
        if (!wishlistIds.includes(p.id)) {
          toggleWishlist(p.id);
        }
      });
    }
  }, [mounted, wishlistIds]);

  const handleMoveToCart = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    
    // Add to cart
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      flavor: 'Classic',
      weight: product.category === 'cakes' ? 1.0 : 0.5,
      isEggless: product.tag?.toLowerCase().includes('eggless') || false,
      message: ''
    });

    // Remove from wishlist
    toggleWishlist(product.id);

    // Trigger visual success feedback
    setAddedItemIds(prev => [...prev, product.id]);
    setTimeout(() => {
      setAddedItemIds(prev => prev.filter(id => id !== product.id));
    }, 1500);
  };

  const handleQuickReorder = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    
    // Reorder just adds directly to cart while keeping in favorites
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      flavor: 'Classic',
      weight: product.category === 'cakes' ? 1.0 : 0.5,
      isEggless: false,
      message: ''
    });

    setAddedItemIds(prev => [...prev, `${product.id}_reorder`]);
    setTimeout(() => {
      setAddedItemIds(prev => prev.filter(id => id !== `${product.id}_reorder`));
    }, 1500);
  };

  // Filter catalog items to only show the favorited ones
  const favoritedProducts = catalog.filter(p => wishlistIds.includes(p.id));

  if (!mounted) {
    return (
      <div className="w-full min-h-[60vh] bg-[#FAF7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-navy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAF7F2] pb-24">
      
      {/* Title Header */}
      <section className="pt-10 pb-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left">
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-primary-navy">Your Favorites</h1>
        <p className="text-xs sm:text-sm text-text-secondary mt-1 max-w-xl leading-relaxed">
          Treat yourself to the flavors you love most. Your curated list of Midways heritage bakes and sweets.
        </p>
      </section>

      {/* Grid of Wishlist Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="bg-white border border-border rounded-lg h-80 animate-pulse" />
            ))}
          </div>
        ) : favoritedProducts.length === 0 ? (
          /* Empty Wishlist Recovery State */
          <div className="bg-white border border-border rounded-3xl p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto mt-6 shadow-sm">
            <div className="h-16 w-16 bg-[#FFF4D6] rounded-full flex items-center justify-center text-primary-navy mb-6">
              <Heart className="w-8 h-8 text-[#6E5700] stroke-[1.5]" />
            </div>
            <h3 className="text-lg font-serif font-bold text-primary-navy mb-2">No Favorites Saved Yet</h3>
            <p className="text-xs text-text-secondary max-w-md leading-relaxed mb-6 font-sans">
              Browsing pastries and cookies? Tap the heart icon on any selection in our menu to save them here for quick reordering!
            </p>
            <Link
              href="/menu"
              className="bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold py-3 px-8 rounded-full transition-all active:scale-95 shadow-sm"
            >
              Go to Bakery Menu
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence>
              {favoritedProducts.map((product) => {
                const isItemAdded = addedItemIds.includes(product.id);
                const isReorderAdded = addedItemIds.includes(`${product.id}_reorder`);
                
                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group bg-white rounded-lg overflow-hidden border border-border shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full relative"
                  >
                    {/* Flush Product Image */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50 flex-shrink-0">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                      
                      {/* Floating Heart Icon Toggle */}
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-3 right-3 p-2 bg-white/95 backdrop-blur-sm rounded-full shadow-sm text-accent-red hover:scale-110 active:scale-90 transition-all border border-border"
                      >
                        <Heart className="w-4 h-4 fill-accent-red" />
                      </button>

                      {/* Weight Text (e.g. 400g / Slice) */}
                      {product.weightText && (
                        <span className="absolute bottom-3 right-3 bg-dark-surface/75 backdrop-blur-sm px-2 py-0.5 rounded text-[9px] font-ui font-semibold text-white">
                          {product.weightText}
                        </span>
                      )}

                      {/* Promo Tag */}
                      {product.tag && (
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[8px] font-ui font-extrabold uppercase shadow-sm bg-[#FFF4D6] text-[#6E5700] border border-[#FFE089]">
                          {product.tag}
                        </span>
                      )}
                    </div>

                    {/* Card Body Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5 mb-4">
                        {/* Rating */}
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-warm-yellow fill-warm-yellow" />
                          <span className="text-[10px] font-ui font-extrabold text-primary-navy">
                            {product.rating}
                          </span>
                          <span className="text-[9px] text-text-secondary font-sans">
                            ({product.reviews})
                          </span>
                        </div>

                        <h3 className="text-base font-serif font-bold text-text-primary group-hover:text-primary-navy transition-colors">
                          {product.name}
                        </h3>
                        
                        <p className="text-[11px] text-text-secondary font-sans leading-relaxed line-clamp-2">
                          {product.description}
                        </p>
                      </div>

                      {/* Action buttons section */}
                      <div className="space-y-2.5 pt-3 border-t border-border/50">
                        {/* Price Display */}
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-text-secondary font-sans">Price</span>
                          <span className="text-sm font-ui font-extrabold text-primary-navy">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>
                        </div>

                        {/* Move to Cart Button (Primary CTA - rounded-xl/24px) */}
                        <button
                          onClick={(e) => handleMoveToCart(product, e)}
                          className={`w-full h-10 rounded-xl text-xs font-ui font-bold flex items-center justify-center gap-1.5 transition-all active:scale-98 ${
                            isItemAdded 
                              ? 'bg-[#22C55E] text-white' 
                              : 'bg-accent-red hover:bg-[#D32F2F] text-white shadow-sm hover:shadow-md'
                          }`}
                        >
                          {isItemAdded ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Moved to Cart</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Move to Cart</span>
                            </>
                          )}
                        </button>

                        {/* Quick Reorder Button (Secondary CTA - outline rounded-xl/24px) */}
                        <button
                          onClick={(e) => handleQuickReorder(product, e)}
                          className={`w-full h-10 rounded-xl text-xs font-ui font-bold flex items-center justify-center gap-1.5 border transition-all active:scale-98 ${
                            isReorderAdded 
                              ? 'bg-green-50 border-[#22C55E] text-[#22C55E]' 
                              : 'border-primary-navy text-primary-navy hover:bg-primary-navy/5'
                          }`}
                        >
                          {isReorderAdded ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Added +1</span>
                            </>
                          ) : (
                            <span>Quick Reorder</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

    </div>
  );
}
