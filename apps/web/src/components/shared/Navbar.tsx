'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCartStore } from '../../stores/useCartStore';
import { 
  ShoppingBag, 
  Heart, 
  Search, 
  Menu as MenuIcon, 
  X, 
  Trash2, 
  Plus, 
  Minus,
  Sparkles,
  Info,
  User as UserIcon
} from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useRealtime } from '../../hooks/useRealtime';

export default function Navbar() {
  const pathname = usePathname();
  const { items, removeItem, updateQuantity, getCartTotal, getCartCount } = useCartStore();
  const { user } = useAuthStore();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [announcement, setAnnouncement] = useState<string>('');

  const fetchAnnouncement = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    fetch(`${apiUrl}/api/admin/cms/home`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data && data.data.announcement) {
          setAnnouncement(data.data.announcement.text || '');
        }
      })
      .catch(err => console.error('Failed to fetch announcement', err));
  };

  useEffect(() => {
    fetchAnnouncement();
  }, []);

  useRealtime(['cms_changed'], () => {
    fetchAnnouncement();
  });

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);

    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const totalCount = mounted ? getCartCount() : 0;
  const totalAmount = mounted ? getCartTotal() : 0;

  const isHome = pathname === '/';

  const [navLinks, setNavLinks] = useState<any[]>([
    { name: 'Cakes', href: '/menu?category=celebration-cakes' },
    { name: 'Cookies', href: '/menu?category=cookies' },
    { name: 'Savories', href: '/menu?category=savories' },
    { name: 'Gifts', href: '/menu?category=gift-hampers' },
    { name: 'Custom Cakes', href: '/customize', isSpecial: true }
  ]);

  useEffect(() => {
    // Fetch dynamic navbar links from CMS
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    fetch(`${apiUrl}/api/admin/cms/navbar`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data && data.data.links) {
          // Filter out hidden links
          const visibleLinks = data.data.links.filter((link: any) => !link.isHidden);
          setNavLinks(visibleLinks);
        }
      })
      .catch(err => console.error('Failed to fetch navbar cms', err));
  }, []);

  // Dynamic Class Names
  const headerClass = isHome
    ? `fixed top-0 left-0 w-full z-50 transition-all duration-300 flex flex-col ${
        isScrolled 
          ? 'bg-[#FAF7F2]/90 backdrop-blur-md border-b border-black/5 text-[#111111] shadow-sm' 
          : 'bg-transparent border-transparent text-white'
      }`
    : `sticky top-0 z-50 w-full transition-all duration-300 bg-[#FAF7F2]/90 backdrop-blur-md border-b border-black/5 text-[#111111] shadow-sm flex flex-col`;

  // Logo always shows in its original colors — no invert filter
  const logoClass = (isHome && !isScrolled)
    ? 'h-10 md:h-12 w-auto object-contain transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]'
    : 'h-8 md:h-10 w-auto object-contain transition-all duration-300';

  // Nav links: transparent white on hero, normal dark on scroll
  const linkClass = (isHome && !isScrolled)
    ? 'text-white/80 hover:text-white font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]'
    : 'text-text-secondary hover:text-primary-navy';

  // Utility icons: transparent white on hero, normal dark on scroll
  const iconClass = (isHome && !isScrolled)
    ? 'text-white/95 hover:text-secondary-container transition-colors drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]'
    : 'text-text-secondary hover:text-primary-navy transition-colors';

  return (
    <>
      <header className={headerClass}>
        {announcement && (
          <div className="w-full bg-[#170f7a] text-[#FFE089] py-1.5 text-center text-[10px] sm:text-xs font-ui font-extrabold tracking-wider uppercase shrink-0">
            {announcement}
          </div>
        )}
        <div className={`mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 transition-all duration-300 ${isScrolled || !isHome ? 'h-20' : 'h-24'}`}>
          
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center">
              <Image 
                src="/logo.png" 
                alt="Midways Bakery Logo" 
                width={160} 
                height={50} 
                priority
                className={logoClass}
                unoptimized
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs font-ui uppercase tracking-widest transition-colors ${
                  pathname === link.href 
                    ? 'text-primary-navy font-bold border-b-2 border-primary-navy pb-1' 
                    : linkClass
                }`}
              >
                {link.isSpecial && <Sparkles className="w-4 h-4 text-warm-yellow animate-pulse inline mr-1" />}
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-4">
            
            {/* Desktop Search Button */}
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`p-2 hover:scale-110 transition-transform ${iconClass}`}
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Wishlist */}
            <Link href="/wishlist" className={`p-2 hover:scale-110 transition-transform relative ${iconClass}`}>
              <Heart className="h-5 w-5" />
            </Link>

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className={`p-2 hover:scale-110 transition-transform relative ${
                totalCount > 0 ? 'text-primary-navy' : iconClass
              }`}
            >
              <ShoppingBag className="h-5 w-5" />
              {totalCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-secondary-container text-on-secondary-container text-[10px] rounded-full flex items-center justify-center font-bold">
                  {totalCount}
                </span>
              )}
            </button>

            {/* Dynamic Sign In button or Profile trigger */}
            {!(mounted && user) ? (
              <Link 
                href="/login" 
                className="hidden md:flex px-6 py-2 rounded-full font-ui-button text-sm transition-all hover:scale-105 active:scale-95 bg-primary-navy text-white hover:bg-primary-container shadow-md"
              >
                Sign In
              </Link>
            ) : (
              <Link 
                href="/dashboard" 
                className={`p-2 hover:scale-110 transition-transform relative flex items-center justify-center ${iconClass}`}
                title={`Dashboard (${user.name})`}
              >
                {user.avatar ? (
                  <div className="relative w-6 h-6 rounded-full overflow-hidden border border-primary-navy/20">
                    <Image src={user.avatar} alt="Profile" fill sizes="24px" className="object-cover animate-fade-in" unoptimized />
                  </div>
                ) : (
                  <UserIcon className="h-5 w-5" />
                )}
              </Link>
            )}

            {/* Mobile menu trigger */}
            <button className={`lg:hidden p-2 ${iconClass}`}>
              <MenuIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mobile Search Overlay */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="w-full bg-[#FAF7F2] border-b border-border px-4 py-3 lg:hidden overflow-hidden"
            >
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="What delicious treat are you looking for?"
                  className="w-full rounded-full border border-border bg-white py-2 pl-4 pr-10 text-sm font-sans outline-none focus:border-primary-navy"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute right-3 top-3 h-4 w-4 text-text-secondary" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 z-50 bg-black"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col h-full"
            >
              {/* Header */}
              <div className="p-6 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-primary-navy" />
                  <h2 className="text-lg font-serif font-bold text-primary-navy">Your Delightful Cart</h2>
                  <span className="text-xs bg-[#FFF4D6] px-2.5 py-1 rounded-full text-[#6E5700] font-medium font-ui">
                    {totalCount} {totalCount === 1 ? 'Item' : 'Items'}
                  </span>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-text-secondary hover:text-primary-navy"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {mounted && items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4">
                    <Image 
                      src="/logo.png" 
                      alt="Empty Cart Logo" 
                      width={120} 
                      height={40} 
                      className="opacity-20 mb-6 object-contain"
                    />
                    <h3 className="text-base font-serif font-semibold text-text-secondary mb-1">Your cart is empty</h3>
                    <p className="text-xs text-text-secondary max-w-xs mb-6 font-sans">
                      Add some of our freshly baked delicious sins to start satisfying your sweet tooth!
                    </p>
                    <Link
                      href="/menu"
                      onClick={() => setIsCartOpen(false)}
                      className="inline-block bg-accent-red hover:bg-[#D32F2F] text-white text-xs font-ui font-semibold py-3 px-6 rounded-full transition-all"
                    >
                      Browse Menu
                    </Link>
                  </div>
                ) : (
                  mounted && items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-3 rounded-xl border border-border bg-[#FAF7F2] relative group">
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-white flex-shrink-0 border border-border">
                        <Image
                          src={item.image || "/logo.png"}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <h4 className="text-sm font-serif font-bold text-text-primary truncate">{item.name}</h4>
                          <p className="text-[11px] text-text-secondary mt-0.5 font-sans">
                            {item.weight}kg • {item.flavor} • {item.isEggless ? 'Eggless' : 'With Egg'}
                          </p>
                          {item.message && (
                            <p className="text-[10px] text-primary-navy italic mt-1 font-sans border-l-2 border-primary-navy pl-1.5 truncate">
                              "{item.message}"
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm font-ui font-bold text-primary-navy">
                            ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                          </span>
                          
                          {/* Stepper */}
                          <div className="flex items-center border border-border rounded-full bg-white px-2 py-1">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 hover:bg-gray-100 rounded-full transition-colors text-text-secondary"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-ui font-bold w-6 text-center text-text-primary">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 hover:bg-gray-100 rounded-full transition-colors text-text-secondary"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="absolute top-2 right-2 text-text-secondary hover:text-accent-red opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Drawer Footer */}
              {mounted && items.length > 0 && (
                <div className="p-6 border-t border-border bg-[#FAF7F2]">
                  {/* Smart Upsell Alert */}
                  {totalAmount < 500 && (
                    <div className="mb-4 flex items-center gap-2 p-2 bg-[#FFF4D6] rounded-lg border border-[#FFE089]">
                      <Info className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
                      <p className="text-[10px] font-sans text-[#6E5700]">
                        Add <strong>₹{(500 - totalAmount).toLocaleString('en-IN')}</strong> more for free home delivery!
                      </p>
                    </div>
                  )}

                  <div className="space-y-1.5 mb-6">
                    <div className="flex justify-between text-xs text-text-secondary font-sans">
                      <span>Subtotal</span>
                      <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-xs text-text-secondary font-sans">
                      <span>Delivery Fee</span>
                      <span>{totalAmount >= 500 ? 'FREE' : '₹49'}</span>
                    </div>
                    <div className="border-t border-border my-2 pt-2 flex justify-between text-base font-serif font-bold text-primary-navy">
                      <span>Total Amount</span>
                      <span>₹{(totalAmount >= 500 ? totalAmount : totalAmount + 49).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    <Link
                      href="/cart"
                      onClick={() => setIsCartOpen(false)}
                      className="w-full text-center border border-primary-navy hover:bg-primary-navy hover:text-white text-primary-navy text-sm font-ui font-semibold py-3.5 rounded-full transition-all"
                    >
                      View Cart & Details
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={() => setIsCartOpen(false)}
                      className="w-full text-center bg-accent-red hover:bg-[#D32F2F] text-white text-sm font-ui font-semibold py-3.5 rounded-full transition-all shadow-md shadow-accent-red/20 flex items-center justify-center gap-2"
                    >
                      Proceed to Checkout
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
