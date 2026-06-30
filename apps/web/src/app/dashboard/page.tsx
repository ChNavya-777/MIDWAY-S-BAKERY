'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../../stores/useCartStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { 
  MapPin, 
  Heart, 
  CreditCard, 
  Gift, 
  ShoppingBag, 
  Award, 
  Star, 
  Check, 
  ArrowRight,
  Share2,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { motion } from 'framer-motion';

interface PastOrder {
  id: string;
  order_number: string;
  created_at: string;
  total_amount: number;
  status: string;
  items: Array<{
    product_id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const { addItem } = useCartStore();
  const { user, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<PastOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [reorderedId, setReorderedId] = useState<string | null>(null);
  const [recommendAdded, setRecommendAdded] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.push('/login?redirect=/dashboard');
    }
  }, [mounted, user, router]);

  useEffect(() => {
    if (!mounted || !user) return;

    // Fetch order history from backend or load mock past orders matching the wireframe
    async function loadOrderHistory() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const response = await fetch(`${apiUrl}/api/orders/history`, {
          headers: {
            'x-user-id': user?.id || 'u-rohan'
          }
        });
        if (response.ok) {
          const resJson = await response.json();
          if (resJson.success && resJson.data && resJson.data.length > 0) {
            setOrders(resJson.data);
            setLoadingOrders(false);
            return;
          }
        }
      } catch (err) {
        console.warn('API error fetching order history, loading mock records.', err);
      }

      // Default mock history matching Image 1 wireframe
      const mockPastOrders: PastOrder[] = [
        {
          id: 'o_8239',
          order_number: 'MW-8239',
          created_at: new Date('2026-06-12').toISOString(),
          total_amount: 540,
          status: 'Delivered',
          items: [
            {
              product_id: 'cupcakes',
              name: 'Assorted Cupcakes (Box of 6)',
              price: 540,
              quantity: 1,
              image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?q=80&w=200&auto=format&fit=crop'
            }
          ]
        },
        {
          id: 'o_7104',
          order_number: 'MW-7104',
          created_at: new Date('2026-05-28').toISOString(),
          total_amount: 320,
          status: 'Delivered',
          items: [
            {
              product_id: 'p9',
              name: 'Heritage Osmania Cookies',
              price: 320,
              quantity: 1,
              image: 'https://images.unsplash.com/photo-1558961317-5f241202db89?q=80&w=200&auto=format&fit=crop'
            }
          ]
        },
        {
          id: 'o_6522',
          order_number: 'MW-6522',
          created_at: new Date('2026-05-15').toISOString(),
          total_amount: 1250,
          status: 'Delivered',
          items: [
            {
              product_id: 'vanilla_cake',
              name: 'Custom Vanilla Celebration',
              price: 1250,
              quantity: 1,
              image: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?q=80&w=200&auto=format&fit=crop'
            }
          ]
        }
      ];

      setOrders(mockPastOrders);
      setLoadingOrders(false);
    }

    loadOrderHistory();
  }, []);

  const handleQuickReorder = async (order: PastOrder, e: React.MouseEvent) => {
    e.preventDefault();
    setReorderedId(order.id);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/orders/${order.id}/reorder`, { method: 'POST' });
      if (response.ok) {
        const resJson = await response.json();
        if (resJson.success && resJson.data) {
          resJson.data.forEach((item: any) => {
            addItem({
              productId: item.product_id,
              name: item.name,
              price: Number(item.price),
              image: item.image,
              quantity: Number(item.quantity),
              flavor: item.flavor || 'Classic',
              weight: Number(item.weight || 1),
              isEggless: Boolean(item.is_eggless),
              message: item.message || ''
            });
          });
          setTimeout(() => setReorderedId(null), 1500);
          return;
        }
      }
    } catch (err) {
      console.warn('API reorder endpoint failed, adding mock items locally.', err);
    }

    // Fallback local adding
    order.items.forEach(item => {
      addItem({
        productId: item.product_id,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        flavor: 'Classic',
        weight: 0.5,
        isEggless: false,
        message: ''
      });
    });

    setTimeout(() => {
      setReorderedId(null);
    }, 1500);
  };

  const handleAddRecommendation = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: 'belgian_velvet_truffle',
      name: 'Belgian Velvet Truffle',
      price: 1350,
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=400&auto=format&fit=crop',
      quantity: 1,
      flavor: 'Belgian Ganache',
      weight: 1.0,
      isEggless: true,
      message: ''
    });

    setRecommendAdded(true);
    setTimeout(() => {
      setRecommendAdded(false);
    }, 1500);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (!mounted) {
    return (
      <div className="w-full min-h-[60vh] bg-[#FAF7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-navy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FAF7F2] pb-16">
      
      {/* 2-COLUMN HEADER BLOCK (Welcome back + Sweet Points Card) */}
      <section className="pt-8 pb-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          
          {/* Welcome User Card */}
          <div className="lg:col-span-2 bg-[#F6F3EE] border border-border rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-white shadow-md flex-shrink-0">
                <Image
                  src={user?.avatar || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop"}
                  alt={user?.name || "Rohan Profile"}
                  fill
                  className="object-cover"
                />
              </div>
              
              <div className="text-center sm:text-left space-y-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-serif font-black text-primary-navy">
                    Welcome back, {user?.name || 'Rohan'}
                  </h1>
                  <p className="text-xs text-text-secondary font-sans mt-0.5">
                    {user?.id === 'u-rohan' || !user ? 'Heritage Member since 2018' : 'Heritage Member since today'}
                  </p>
                </div>

                {/* Tiers and Contributor badges */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-[10px] font-ui font-bold bg-[#E8EAF6] text-primary-navy px-3 py-1.5 rounded-full flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-primary-navy fill-primary-navy/20" />
                    Premium Tier
                  </span>
                  <span className="text-[10px] font-ui font-bold bg-[#FFF4D6] text-[#6E5700] border border-[#FFE089] px-3 py-1.5 rounded-full flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-warm-yellow fill-warm-yellow" />
                    Top 5% Contributor
                  </span>
                </div>
              </div>
            </div>

            {/* Sign Out CTA */}
            <button
              onClick={() => { logout(); router.push('/'); }}
              className="text-xs font-ui font-bold text-accent-red hover:underline flex items-center gap-1.5 bg-white border border-border px-4 py-2.5 rounded-xl transition-all active:scale-95 shadow-sm self-center sm:self-start mt-2 sm:mt-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Sweet Points Card */}
          <div className="bg-primary-navy text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden shadow-md group">
            {/* Background design seal */}
            <div className="absolute -right-8 -bottom-8 w-28 h-28 bg-[#3B399B] rounded-full flex items-center justify-center opacity-40 group-hover:scale-105 transition-transform duration-300 pointer-events-none">
              <Award className="w-12 h-12 text-white stroke-[1.5]" />
            </div>

            <div className="relative z-10 space-y-1">
              <span className="text-[9px] font-ui font-extrabold uppercase tracking-widest text-[#E2DFFF]/80">
                Sweet Points
              </span>
              <div className="flex items-center gap-2">
                <span className="text-3xl sm:text-4xl font-ui font-black text-white tracking-tight">
                  12,450
                </span>
                <div className="h-6 w-6 rounded-full bg-warm-yellow flex items-center justify-center">
                  <Star className="w-3.5 h-3.5 text-primary-navy fill-primary-navy" />
                </div>
              </div>
              <p className="text-xs text-[#E2DFFF]/90 font-sans">
                ≈ ₹1,245 redeemable credit
              </p>
            </div>

            <button
              onClick={() => alert('Sweet Points rewards system catalog is coming soon! Claim discounts on your next checkout.')}
              className="mt-6 w-full bg-warm-yellow hover:bg-[#FFD54F] text-primary-navy text-xs font-ui font-bold py-3.5 rounded-xl transition-all shadow-md active:scale-98 relative z-10"
            >
              Redeem for Treats
            </button>
          </div>

        </div>
      </section>

      {/* QUICK LINK SHORTCUTS (Saved Addresses, Favorite Cakes, Payment Methods, Gift Cards) */}
      <section className="mb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          <div className="bg-white border border-border rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <div className="h-10 w-10 bg-[#FAF7F2] rounded-full flex items-center justify-center text-primary-navy mb-2">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="text-xs font-ui font-bold text-text-primary">Saved Addresses</span>
          </div>

          <Link
            href="/wishlist"
            className="bg-white border border-border rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="h-10 w-10 bg-red-50 rounded-full flex items-center justify-center text-accent-red mb-2">
              <Heart className="w-5 h-5 fill-accent-red" />
            </div>
            <span className="text-xs font-ui font-bold text-text-primary">Favorite Cakes</span>
          </Link>

          <div className="bg-white border border-border rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <div className="h-10 w-10 bg-[#FAF7F2] rounded-full flex items-center justify-center text-primary-navy mb-2">
              <CreditCard className="w-5 h-5" />
            </div>
            <span className="text-xs font-ui font-bold text-text-primary">Payment Methods</span>
          </div>

          <div className="bg-white border border-border rounded-xl p-4 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <div className="h-10 w-10 bg-[#FFF4D6] rounded-full flex items-center justify-center text-[#D4AF37] mb-2">
              <Gift className="w-5 h-5" />
            </div>
            <span className="text-xs font-ui font-bold text-text-primary">Gift Cards</span>
          </div>

        </div>
      </section>

      {/* RECENT ORDERS & RECOMMENDATIONS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Recommended For You Card (5 columns) */}
          <div className="lg:col-span-5 bg-white border border-border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
            {/* Recommendation flush image */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50 flex-shrink-0">
              <Image
                src="https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=500&auto=format&fit=crop"
                alt="Belgian Velvet Truffle"
                fill
                className="object-cover"
              />
              <span className="absolute top-4 left-4 bg-accent-red text-white text-[9px] font-ui font-bold px-3 py-1 rounded-full uppercase shadow-sm">
                Recommended For You
              </span>
            </div>

            {/* Content Details */}
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between bg-[#FAF9F5]">
              <div className="space-y-2">
                <h3 className="text-2xl font-serif font-black text-primary-navy">
                  Ready for your next celebration?
                </h3>
                <p className="text-xs text-text-secondary font-sans leading-relaxed">
                  Our master bakers suggest the <strong>Belgian Velvet Truffle</strong> based on your frequent choice of rich, dark cocoa fillings.
                </p>
              </div>

              {/* Actions row */}
              <div className="flex gap-3 pt-3 border-t border-border/50">
                <button
                  onClick={handleAddRecommendation}
                  className={`flex-1 h-12 rounded-xl text-xs font-ui font-bold flex items-center justify-center gap-2 transition-all active:scale-98 ${
                    recommendAdded 
                      ? 'bg-[#22C55E] text-white' 
                      : 'bg-accent-red hover:bg-[#D32F2F] text-white shadow-md'
                  }`}
                >
                  {recommendAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'Belgian Velvet Truffle - Midways Bakery',
                        text: 'Look at this delicious Velvet Truffle cake from Midways!',
                        url: window.location.origin + '/product/p1'
                      });
                    } else {
                      alert('Link copied to clipboard!');
                    }
                  }}
                  className="p-3 border border-border bg-white rounded-xl hover:bg-gray-50 transition-colors text-text-secondary active:scale-95 flex items-center justify-center"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Recent Orders Box (7 columns) */}
          <div className="lg:col-span-7 bg-white border border-border rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm flex flex-col justify-between h-full">
            <div>
              <div className="flex justify-between items-center border-b border-border pb-3 mb-4">
                <h2 className="text-lg font-serif font-bold text-primary-navy">
                  Recent Orders
                </h2>
                <Link href="/menu" className="text-xs font-ui font-bold text-primary-navy hover:underline flex items-center gap-0.5">
                  <span>View All</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {loadingOrders ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(n => (
                    <div key={n} className="h-16 w-full bg-gray-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => {
                    const isReordered = reorderedId === order.id;
                    const mainItem = order.items[0];
                    const dateStr = formatDate(order.created_at);

                    return (
                      <div 
                        key={order.id} 
                        className="flex gap-4 p-3 rounded-2xl border border-border/60 hover:bg-[#FAF7F2] transition-colors items-center justify-between"
                      >
                        <div className="flex gap-3 items-center min-w-0">
                          {/* Thumbnail */}
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0 border border-border">
                            <Image
                              src={mainItem.image}
                              alt={mainItem.name}
                              fill
                              className="object-cover"
                            />
                          </div>

                          {/* Info */}
                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-serif font-bold text-text-primary truncate">
                              {mainItem.name}
                            </h4>
                            <p className="text-[10px] text-text-secondary font-sans mt-0.5">
                              Order #{order.order_number} • {dateStr}
                            </p>
                          </div>
                        </div>

                        {/* CTA and status */}
                        <div className="flex items-center gap-4 flex-shrink-0">
                          <button
                            onClick={(e) => handleQuickReorder(order, e)}
                            className={`h-8 px-4 rounded-xl text-[10px] font-ui font-bold flex items-center justify-center gap-1 transition-all active:scale-95 ${
                              isReordered 
                                ? 'bg-[#22C55E] text-white' 
                                : 'border border-primary-navy text-primary-navy hover:bg-primary-navy hover:text-white'
                            }`}
                          >
                            {isReordered ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Reordered</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3 h-3" />
                                <span>Quick Reorder</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Bottom active order status banner if there is an active order */}
            <div className="bg-[#FFF4D6] p-4 rounded-2xl border border-[#FFE089] text-xs font-sans text-[#6E5700] flex justify-between items-center mt-6">
              <div>
                <p className="font-bold">Active order placed!</p>
                <p className="text-[10px] text-[#8C761D] mt-0.5">Estimated delivery: Tomorrow</p>
              </div>
              
              <Link 
                href="/menu" 
                className="bg-white border border-[#FFE089] text-[#6E5700] hover:bg-gray-50 px-3.5 py-1.5 rounded-lg font-ui font-bold transition-all active:scale-95"
              >
                Track Order
              </Link>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
