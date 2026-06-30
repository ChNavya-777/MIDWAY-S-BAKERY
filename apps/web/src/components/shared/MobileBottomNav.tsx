'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCartStore } from '../../stores/useCartStore';
import { Home, Compass, Sparkles, ShoppingCart, User } from 'lucide-react';

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { getCartCount } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? getCartCount() : 0;

  const tabs = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Menu', href: '/menu', icon: Compass },
    { name: 'Customize', href: '/customize', icon: Sparkles, highlight: true },
    { name: 'Cart', href: '/cart', icon: ShoppingCart, badge: cartCount },
    { name: 'Profile', href: '/dashboard', icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-t border-border px-4 py-2 flex justify-around items-center shadow-lg pb-safe-bottom">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.href;
        
        if (tab.highlight) {
          return (
            <Link key={tab.href} href={tab.href} className="relative -top-4 flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-primary-navy flex items-center justify-center shadow-lg shadow-primary-navy/40 border-4 border-[#FAF7F2] transition-transform active:scale-90">
                <Icon className="w-6 h-6 text-warm-yellow animate-pulse" />
              </div>
              <span className="text-[10px] font-ui font-medium text-primary-navy mt-1">
                {tab.name}
              </span>
            </Link>
          );
        }

        return (
          <Link key={tab.href} href={tab.href} className="flex flex-col items-center py-1.5 px-3 relative transition-all active:scale-95">
            <div className="relative">
              <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-primary-navy' : 'text-text-secondary'}`} />
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent-red text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-white">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className={`text-[10px] font-ui font-medium mt-1 transition-colors ${isActive ? 'text-primary-navy font-semibold' : 'text-text-secondary'}`}>
              {tab.name}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
