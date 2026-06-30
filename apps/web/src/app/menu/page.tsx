'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '../../stores/useCartStore';
import { 
  Search, 
  Heart, 
  Star, 
  MapPin, 
  AlertCircle,
  Truck,
  Check,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRealtime } from '../../hooks/useRealtime';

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

export default function MenuPage() {
  const { addItem } = useCartStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  
  // Custom states for filters
  const [occasions, setOccasions] = useState<string[]>([]);
  const [flavors, setFlavors] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch products from Express backend
  useEffect(() => {
    async function loadProducts() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        // Build query URL
        let url = `${apiUrl}/api/products?`;
        if (activeCategory !== 'all') {
          url += `category=${activeCategory}&`;
        }
        if (searchQuery) {
          url += `search=${encodeURIComponent(searchQuery)}&`;
        }
        
        const response = await fetch(url);
        if (response.ok) {
          const resJson = await response.json();
          if (resJson.success && resJson.data) {
            setProducts(resJson.data);
          }
        }
      } catch (err) {
        console.error('API connection failed to fetch products.', err);
      } finally {
        setLoading(false);
      }
    }
    setLoading(true);
    loadProducts();
  }, [activeCategory, searchQuery, refreshTrigger]);

  useRealtime(['catalog_changed'], () => {
    setRefreshTrigger(prev => prev + 1);
  });

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (favorites.includes(id)) {
      setFavorites(favorites.filter(fav => fav !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  const handleToggleOccasion = (occ: string) => {
    if (occasions.includes(occ)) {
      setOccasions(occasions.filter(o => o !== occ));
    } else {
      setOccasions([...occasions, occ]);
    }
  };

  const handleToggleFlavor = (flv: string) => {
    if (flavors.includes(flv)) {
      setFlavors(flavors.filter(f => f !== flv));
    } else {
      setFlavors([...flavors, flv]);
    }
  };

  const handleQuickAdd = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      flavor: 'Classic Belgian',
      weight: 1,
      isEggless: product.tag === 'EGGLESS',
      message: '',
    });
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 2000);
  };

  const handleSelectSuggestedCategory = (chip: string) => {
    setSearchQuery('');
    if (chip === 'Eggless Cakes') {
      setActiveCategory('eggless');
    } else if (chip === 'Fruit Pastries') {
      setActiveCategory('savories');
      setSearchQuery('Fruit');
    } else if (chip === 'Artisanal Bread') {
      setActiveCategory('savories');
      setSearchQuery('Bread');
    } else if (chip === 'Gift Hampers') {
      setActiveCategory('gifts');
    } else if (chip === 'Vegan Collection') {
      setActiveCategory('cakes');
      setSearchQuery('Vegan');
    }
  };

  const categoriesList = [
    { id: 'all', name: 'All Specialities' },
    { id: 'cakes', name: 'Cakes' },
    { id: 'eggless', name: 'Eggless' },
    { id: 'cookies', name: 'Cookies' },
    { id: 'gifts', name: 'Gift Hampers' },
    { id: 'savories', name: 'Savories' }
  ];

  return (
    <div className="w-full bg-[#FAF7F2] pb-16">
      
      {/* 1. TOP DELIVERY BAR ALERT (Exactly like Image 2) */}
      <div className="bg-[#E8EAF6] py-3 text-center border-b border-border">
        <div className="flex items-center justify-center gap-2 text-xs font-ui font-semibold text-primary-navy">
          <Truck className="w-4 h-4 text-primary-navy animate-bounce" />
          <span>Delivering to Hyderabad in 60 mins</span>
        </div>
      </div>

      {/* 2. HEADER & SEARCH BAR */}
      <section className="pt-8 pb-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-primary-navy">
            Discover Our Heritage
          </h1>
          
          {/* Search bar input */}
          <div className="relative w-full md:w-96 flex items-center">
            <input
              type="text"
              placeholder="Search our signature cakes..."
              className="w-full rounded-full border border-border bg-white py-3 pl-5 pr-12 text-sm font-sans outline-none focus:border-primary-navy focus:ring-1 focus:ring-primary-navy transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute right-4 top-3.5 h-4 w-4 text-text-secondary" />
          </div>
        </div>
      </section>

      {/* 3. CATEGORY PILLS BAR */}
      <section className="py-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categoriesList.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-ui font-semibold whitespace-nowrap transition-all border ${
                activeCategory === cat.id
                  ? 'bg-warm-yellow text-primary-navy border-warm-yellow shadow-sm font-bold'
                  : 'bg-white text-text-secondary border-border hover:bg-gray-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* 4. MAIN LAYOUT (Split: filters + products) */}
      <section className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Left panel: Filters (visible on desktop, slides on mobile) */}
          <aside className="w-full lg:w-64 space-y-6 flex-shrink-0 lg:sticky lg:top-24">
            <div className="bg-white border border-border rounded-3xl p-6 space-y-6 shadow-sm">
              <h2 className="text-base font-serif font-bold text-primary-navy pb-3 border-b border-border">
                Filter Selection
              </h2>

              {/* Occasion Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-ui font-bold text-text-primary uppercase tracking-wider">Occasion</h3>
                <div className="space-y-2 font-sans text-xs">
                  {['Birthday', 'Anniversary', 'Celebration'].map((occ) => (
                    <label key={occ} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={occasions.includes(occ)}
                        onChange={() => handleToggleOccasion(occ)}
                        className="rounded border-border text-primary-navy focus:ring-primary-navy h-4 w-4"
                      />
                      <span className="text-text-secondary hover:text-text-primary transition-colors">{occ}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Flavor Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-ui font-bold text-text-primary uppercase tracking-wider">Flavor</h3>
                <div className="grid grid-cols-2 gap-2">
                  {['Chocolate', 'Vanilla', 'Red Velvet', 'Fruit'].map((flv) => {
                    const isSelected = flavors.includes(flv);
                    return (
                      <button
                        key={flv}
                        type="button"
                        onClick={() => handleToggleFlavor(flv)}
                        className={`py-2 px-3 rounded-xl border text-[10px] font-ui font-semibold text-center transition-all ${
                          isSelected
                            ? 'bg-primary-navy/5 text-primary-navy border-primary-navy font-bold'
                            : 'bg-[#FAF7F2] text-text-secondary border-border hover:bg-gray-100'
                        }`}
                      >
                        {flv}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Heritage Pick Card (Exactly matching Image 2) */}
            <div className="bg-primary-navy rounded-3xl p-6 text-white relative overflow-hidden shadow-md flex flex-col justify-between h-[220px]">
              {/* Decorative Circle */}
              <div className="absolute -bottom-8 -right-8 w-28 h-28 bg-white/5 rounded-full border border-white/5" />
              
              <div className="space-y-2">
                <span className="text-[9px] font-ui font-bold uppercase tracking-widest text-warm-yellow bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
                  Heritage Pick
                </span>
                <p className="text-sm font-serif leading-relaxed mt-2">
                  Our classic Osmania Biscuits are fresh from the oven.
                </p>
              </div>

              <div className="mt-4">
                <Link
                  href="/product/p12"
                  className="inline-block bg-warm-yellow hover:bg-hover-yellow text-primary-navy text-xs font-ui font-bold py-3 w-full text-center rounded-full transition-all active:scale-95"
                >
                  Shop Now
                </Link>
              </div>
            </div>
          </aside>

          {/* Right panel: Product Grid */}
          <div className="flex-1 w-full space-y-8">
            {loading ? (
              /* Loading Skeletons */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white border border-border rounded-2xl aspect-[3/4] animate-pulse p-4 space-y-4">
                    <div className="w-full aspect-[4/3] bg-gray-100 rounded-xl" />
                    <div className="h-4 bg-gray-100 rounded w-2/3" />
                    <div className="h-3 bg-gray-100 rounded w-full" />
                    <div className="h-8 bg-gray-100 rounded-full w-full" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              /* Empty State matching Image 2 */
              <div className="bg-white border border-border rounded-3xl p-10 sm:p-16 text-center flex flex-col items-center justify-center min-h-[380px] space-y-6">
                <div className="h-16 w-16 bg-[#FAF7F2] rounded-full flex items-center justify-center border border-border text-text-secondary">
                  <Search className="w-8 h-8 stroke-[1.2]" />
                </div>
                
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl font-serif font-black text-primary-navy">No matching treats found</h3>
                  <p className="text-xs text-text-secondary font-sans leading-relaxed">
                    We couldn't find any creations matching your search query. Check your spelling or try exploring these popular categories:
                  </p>
                </div>

                {/* Suggested Category Chips */}
                <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl">
                  {['Eggless Cakes', 'Fruit Pastries', 'Artisanal Bread', 'Gift Hampers', 'Vegan Collection'].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleSelectSuggestedCategory(chip)}
                      className="bg-[#FAF7F2] hover:bg-white border border-border hover:border-primary-navy text-[11px] font-ui font-semibold text-text-secondary hover:text-primary-navy px-4 py-2 rounded-full transition-all active:scale-95"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => { setActiveCategory('all'); setSearchQuery(''); }}
                  className="mt-2 bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-semibold py-3 px-8 rounded-full shadow-md transition-all active:scale-95"
                >
                  Reset Search
                </button>
              </div>
            ) : (
              /* Product Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((product) => {
                  const isFavorite = favorites.includes(product.id);
                  return (
                    <Link
                      key={product.id}
                      href={`/product/${product.id}`}
                      className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-border shadow-sm hover:shadow-lg transition-all duration-300 relative"
                    >
                      {/* Product Image */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Favorite button */}
                        <button
                          onClick={(e) => handleToggleFavorite(product.id, e)}
                          className="absolute top-3 right-3 p-2 bg-white/95 backdrop-blur-sm rounded-full shadow-sm text-text-secondary hover:text-accent-red active:scale-90 transition-all border border-border"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-accent-red text-accent-red' : ''}`} />
                        </button>

                        {/* Tag on top left */}
                        {product.tag && (
                          <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-ui font-bold shadow-sm ${
                            product.tag === 'EGGLESS' 
                              ? 'bg-red-50 text-accent-red border border-red-100' 
                              : 'bg-primary-navy text-white'
                          }`}>
                            {product.tag}
                          </span>
                        )}
                      </div>

                      {/* Details */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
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

                          <p className="text-[11px] text-text-secondary font-sans line-clamp-2">
                            {product.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-5 pt-3 border-t border-border/50">
                          <span className="text-sm font-ui font-extrabold text-primary-navy">
                            ₹{product.price.toLocaleString('en-IN')}
                          </span>

                          <button
                            onClick={(e) => handleQuickAdd(product, e)}
                            className={`h-9 px-4 rounded-full text-xs font-ui font-semibold flex items-center justify-center gap-1 transition-all ${
                              addedProductId === product.id 
                                ? 'bg-[#22C55E] text-white' 
                                : 'bg-accent-red hover:bg-[#D32F2F] text-white shadow-sm'
                            }`}
                          >
                            {addedProductId === product.id ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <span>Add +</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Bottom Actions Banner */}
            <div className="flex justify-center pt-4">
              <button className="bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold py-3.5 px-8 rounded-full transition-all active:scale-95">
                View All Creations
              </button>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
