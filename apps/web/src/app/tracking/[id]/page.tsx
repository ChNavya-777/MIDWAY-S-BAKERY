'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { 
  Check, 
  Clock, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ArrowLeft,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TimelineEvent {
  id: string;
  status: string;
  message: string;
  event_time: string;
}

interface TrackingDetails {
  orderId: string;
  orderNumber: string;
  status: string;
  eta: string;
  minsAway: number;
  timeline: TimelineEvent[];
  deliveryPartner: {
    name: string;
    rating: number;
    avatar: string;
    phone: string;
    distanceRemainingKm: number;
  };
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  flavor?: string;
  weight?: number;
  is_eggless?: boolean;
}

interface FullOrderDetails {
  order: {
    id: string;
    order_number: string;
    delivery_date: string;
    delivery_time: string;
    subtotal: number;
    discount: number;
    delivery_fee: number;
    gst: number;
    total_amount: number;
    status: string;
    payment_status: string;
  };
  items: OrderItem[];
}

export default function TrackingPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [mounted, setMounted] = useState(false);
  const [tracking, setTracking] = useState<TrackingDetails | null>(null);
  const [orderDetails, setOrderDetails] = useState<FullOrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setMounted(true);

    async function loadInitialDetails() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/orders/${id}`);
        if (res.ok) {
          const resJson = await res.json();
          if (resJson.success) {
            setOrderDetails(resJson.data);
            return;
          }
        }
        setError(true);
      } catch (err) {
        console.warn('API error fetching order details.', err);
        setError(true);
      }
    }

    loadInitialDetails();
  }, [id]);

  // Poll tracking updates every 4 seconds to show simulated state transitions in real time
  useEffect(() => {
    if (!mounted) return;

    async function pollTracking() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const res = await fetch(`${apiUrl}/api/orders/${id}/tracking`);
        if (res.ok) {
          const resJson = await res.json();
          if (resJson.success) {
            setTracking(resJson.data);
            setLoading(false);
            
            // Sync status back to orderDetails
            setOrderDetails(prev => {
              if (!prev) return null;
              return {
                ...prev,
                order: {
                  ...prev.order,
                  status: resJson.data.status
                }
              };
            });
            return;
          }
        }
      } catch (err) {
        console.warn('API error polling tracking details.', err);
      }
    }

    pollTracking(); // initial fetch
    const interval = setInterval(pollTracking, 4000);
    return () => clearInterval(interval);
  }, [mounted, id]);

  if (!mounted) {
    return (
      <div className="w-full min-h-[60vh] bg-[#FAF7F2] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-navy border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    /* Graceful Order Fetch Failure State */
    return (
      <div className="w-full bg-[#FAF7F2] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-border rounded-3xl p-8 text-center shadow-lg space-y-5">
          <div className="w-12 h-12 bg-red-50 text-accent-red rounded-full flex items-center justify-center mx-auto">
            <MapPin className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-serif font-bold text-primary-navy">Failed to locate tracking</h2>
          <p className="text-xs text-text-secondary font-sans leading-relaxed">
            We couldn't retrieve tracking information for order ID <strong>{id}</strong>. Verify your order ID or contact customer support.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/dashboard"
              className="bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold py-3 px-6 rounded-xl transition-all text-center"
            >
              Go to Dashboard
            </Link>
            <Link
              href="/menu"
              className="border border-border text-text-secondary hover:bg-gray-50 text-xs font-ui font-bold py-3 px-6 rounded-xl transition-all text-center"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Active status progression helper
  const steps = [
    { key: 'Order Placed', label: 'Order Placed', time: '11:30 AM' },
    { key: 'Preparing', label: 'Preparing Items', time: '11:45 AM' },
    { key: 'Baking', label: 'Baking in Progress', time: '12:00 PM' },
    { key: 'Packed', label: 'Quality Check & Packed', time: '12:20 PM' },
    { key: 'Out for Delivery', label: 'Out for Delivery', time: '12:35 PM' },
    { key: 'Delivered', label: 'Delivered', time: '12:45 PM' }
  ];

  const getStepIndex = (status: string) => {
    const idx = steps.findIndex(s => s.key === status);
    return idx > -1 ? idx : 0;
  };

  const currentStepIndex = tracking ? getStepIndex(tracking.status) : 0;

  // WhatsApp Concierge message helper
  const whatsappUrl = `https://wa.me/914048291029?text=${encodeURIComponent(`Hi Midways! I'd like support for my order ${tracking?.orderNumber || ''}.`)}`;

  return (
    <div className="w-full bg-[#FAF7F2] pb-20">
      
      {/* 2-Column Header Block */}
      <section className="pt-8 pb-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Link href="/dashboard" className="text-text-secondary hover:text-primary-navy p-1 rounded-full hover:bg-gray-100 transition-colors">
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <h1 className="text-2xl sm:text-3xl font-serif font-black text-primary-navy">
                Tracking Order {tracking?.orderNumber || ''}
              </h1>
            </div>
            <p className="text-xs text-text-secondary font-sans ml-7">
              Fulfillment: Standard Delivery • Payment: Paid
            </p>
          </div>

          <div className="bg-white border border-[#FFE089] rounded-2xl p-4 flex items-center gap-3 shadow-sm md:w-64">
            <div className="h-9 w-9 bg-[#FFF4D6] rounded-full flex items-center justify-center text-[#6E5700] flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-text-secondary font-ui font-extrabold uppercase tracking-wider">Estimated Arrival</p>
              <p className="text-sm font-ui font-black text-primary-navy">
                {tracking?.eta || 'Calculating...'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Live Progress Vertical Timeline (7 columns) */}
          <div className="lg:col-span-7 bg-white border border-border rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <h2 className="text-sm font-ui font-extrabold text-primary-navy uppercase tracking-widest border-b border-border pb-3">
              Order Timeline
            </h2>

            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3, 4].map(n => (
                  <div key={n} className="flex gap-4 items-start animate-pulse">
                    <div className="h-6 w-6 rounded-full bg-gray-200" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-4 w-24 bg-gray-200 rounded" />
                      <div className="h-3 w-40 bg-gray-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative pl-6 space-y-8">
                {/* Vertical Connector Line */}
                <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-gray-200 z-0" />
                
                {/* Active Indicator Line */}
                <div 
                  className="absolute left-3 top-2 w-0.5 bg-primary-navy z-0 transition-all duration-700" 
                  style={{ height: `${(currentStepIndex / (steps.length - 1)) * 95}%` }}
                />

                {steps.map((step, idx) => {
                  const isCompleted = idx < currentStepIndex;
                  const isActive = idx === currentStepIndex;
                  const isUpcoming = idx > currentStepIndex;
                  
                  // Find event message if logged
                  const matchedEvent = tracking?.timeline.find(e => {
                    if (step.key === 'Preparing') return e.status === 'Preparing';
                    if (step.key === 'Baking') return e.status === 'Baking';
                    if (step.key === 'Packed') return e.status === 'Packed';
                    if (step.key === 'Out for Delivery') return e.status === 'Out for Delivery';
                    if (step.key === 'Delivered') return e.status === 'Delivered';
                    return e.status === 'Order Placed';
                  });

                  return (
                    <div key={step.key} className="relative flex gap-4 items-start z-10 group">
                      
                      {/* Node circle */}
                      <div className={`h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 border-2 ${
                        isCompleted 
                          ? 'bg-primary-navy border-primary-navy text-white' 
                          : isActive 
                            ? 'bg-warm-yellow border-[#FFE089] text-primary-navy animate-bounce-slow shadow-md' 
                            : 'bg-white border-gray-200 text-gray-300'
                      }`}>
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        ) : (
                          <div className={`h-2 w-2 rounded-full ${isActive ? 'bg-primary-navy' : 'bg-gray-200'}`} />
                        )}
                      </div>

                      {/* Content block */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex justify-between items-center">
                          <h3 className={`text-xs sm:text-sm font-ui font-extrabold ${
                            isActive ? 'text-primary-navy font-black text-sm' : isUpcoming ? 'text-text-secondary/60' : 'text-text-primary'
                          }`}>
                            {step.label}
                          </h3>
                          <span className="text-[9px] text-text-secondary font-sans">{step.time}</span>
                        </div>
                        
                        {/* Status message details */}
                        <p className={`text-[11px] font-sans leading-relaxed ${
                          isActive ? 'text-text-primary' : 'text-text-secondary/70'
                        }`}>
                          {matchedEvent 
                            ? matchedEvent.message 
                            : isUpcoming 
                              ? `Awaiting completion of previous bakes.` 
                              : `Processed by the kitchen crew.`
                          }
                        </p>

                        {/* HIGH FIDELITY GRAPHIC CARD ONLY FOR ACTIVE BAKING STEP */}
                        {isActive && step.key === 'Baking' && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-[#FAF7F2] border border-border rounded-2xl p-4 mt-3 space-y-3 shadow-inner"
                          >
                            <div className="relative h-28 w-full rounded-xl overflow-hidden bg-gray-50 border border-border/60">
                              <Image
                                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&auto=format&fit=crop"
                                alt="Master Baker Baking"
                                fill
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                              <span className="absolute bottom-2.5 left-3 bg-[#FFF4D6] text-[#6E5700] text-[8px] font-ui font-extrabold px-2 py-0.5 rounded-full uppercase border border-[#FFE089]">
                                Currently at: Main Hearth Oven
                              </span>
                            </div>
                            <p className="text-[10px] text-text-secondary font-sans leading-relaxed">
                              🔥 Our master bakers are baking at exactly 220°C in our wood-fired brick oven.
                            </p>
                          </motion.div>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Map Tracker & Partner Info (5 columns) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Map visual card */}
            <div className="bg-white border border-border rounded-3xl p-4 shadow-sm space-y-4">
              <div className="relative h-64 w-full rounded-2xl overflow-hidden bg-gray-100 border border-border/80 shadow-inner">
                {/* Background image Hyderabad street grid */}
                <Image
                  src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=600&auto=format&fit=crop"
                  alt="Street Delivery Tracker Map"
                  fill
                  className="object-cover"
                />
                
                {/* Animated delivery route path */}
                {tracking?.status === 'Out for Delivery' && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 300">
                    {/* Path line */}
                    <path 
                      d="M 100 220 Q 200 120 300 80" 
                      fill="none" 
                      stroke="#2F2D8F" 
                      strokeWidth="3.5" 
                      strokeDasharray="6, 6"
                      className="animate-dash" 
                    />
                    {/* Delivery Location Pin */}
                    <circle cx="300" cy="80" r="8" fill="#E53935" className="animate-ping" />
                    <circle cx="300" cy="80" r="5" fill="#E53935" />
                    {/* Delivery Partner Scooter dot */}
                    <circle cx="150" cy="170" r="6" fill="#22C55E" />
                  </svg>
                )}
                
                {/* Map label stamp */}
                <div className="absolute top-3 right-3 bg-primary-navy/85 backdrop-blur-sm rounded-lg py-1 px-3 border border-primary-navy text-[8px] font-ui font-extrabold text-white tracking-widest">
                  LIVE TRACKING ENGINE
                </div>
              </div>

              {/* Delivery Partner Details Card */}
              {tracking && (
                <div className="bg-[#E8EAF6]/30 border border-border rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex gap-3 items-center min-w-0">
                    <div className="relative h-10 w-10 rounded-full overflow-hidden border border-white flex-shrink-0">
                      <Image
                        src={tracking.deliveryPartner.avatar}
                        alt="Partner Avatar"
                        fill
                        className="object-cover"
                      />
                    </div>
                    
                    <div className="min-w-0">
                      <span className="text-[8px] font-ui font-extrabold uppercase tracking-widest text-primary-navy block mb-0.5">
                        Delivery Partner
                      </span>
                      <h4 className="text-xs font-ui font-bold text-text-primary flex items-center gap-1.5">
                        <span>{tracking.deliveryPartner.name}</span>
                        <span className="text-[#D4AF37] text-[10px] flex items-center gap-0.5">
                          ★ {tracking.deliveryPartner.rating}
                        </span>
                      </h4>
                      <p className="text-[10px] text-text-secondary font-sans">
                        {tracking.status === 'Out for Delivery' ? 'Scooting towards you' : 'Waiting for dispatch'}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`tel:${tracking.deliveryPartner.phone}`}
                    className="h-9 w-9 bg-white hover:bg-gray-50 border border-border rounded-full flex items-center justify-center text-text-secondary hover:text-primary-navy transition-colors active:scale-90"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              )}
              {/* WhatsApp Support CTA */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-ui font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-98"
              >
                <MessageCircle className="w-4 h-4 fill-white text-[#25D366]" />
                <span>WhatsApp Support</span>
              </a>
            </div>

            {/* Cash on Delivery Balance Notice */}
            {orderDetails && orderDetails.order.payment_status?.includes('COD') && (
              <div className="bg-[#FFF4D6] border border-[#FFE089]/60 rounded-3xl p-5 space-y-2 shadow-sm text-left">
                <h4 className="text-[10px] font-ui font-bold uppercase tracking-wider text-primary-navy">
                  Cash / UPI Due on Delivery
                </h4>
                <p className="text-[11px] text-text-secondary font-sans leading-relaxed">
                  You have paid a confirmation advance of <strong>₹100</strong> online. The remaining balance of <strong>₹{(orderDetails.order.total_amount - 100).toLocaleString('en-IN')}</strong> will be collected by our rider upon delivery.
                </p>
                <div className="text-xs font-ui font-extrabold text-accent-red pt-1.5 flex justify-between border-t border-black/5 mt-1">
                  <span>Balance Due:</span>
                  <span>₹{(orderDetails.order.total_amount - 100).toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            {/* Order details block */}
            {orderDetails && (
              <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm text-left">
                <h3 className="text-xs font-ui font-extrabold text-primary-navy uppercase tracking-widest border-b border-border pb-3">
                  Order Details
                </h3>

                <div className="space-y-3">
                  {orderDetails.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-xs">
                      <span className="text-text-secondary font-sans">
                        {item.quantity}x {item.name} {item.weight ? `(${item.weight}kg)` : ''}
                      </span>
                      <span className="font-ui font-bold text-primary-navy">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}

                  <div className="border-t border-border pt-3.5 mt-2 space-y-2 text-xs font-ui text-primary-navy">
                    {orderDetails.order.payment_status?.includes('COD') ? (
                      <>
                        <div className="flex justify-between items-center text-muted-foreground font-medium">
                          <span>Total Order Value</span>
                          <span>₹{orderDetails.order.total_amount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between items-center text-green-600 font-bold">
                          <span>Confirmation Advance Paid</span>
                          <span>₹100</span>
                        </div>
                        <div className="flex justify-between items-center font-extrabold border-t border-border pt-2 text-accent-red">
                          <span>Balance Due on Delivery</span>
                          <span>₹{(orderDetails.order.total_amount - 100).toLocaleString('en-IN')}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between items-center font-extrabold">
                        <span>Total Amount Paid</span>
                        <span>₹{orderDetails.order.total_amount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>
      </section>

    </div>
  );
}
