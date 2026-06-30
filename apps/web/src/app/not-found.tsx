'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Home, Flame } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="w-full bg-[#FAF7F2] min-h-[85vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-10 items-center bg-white border border-border rounded-3xl p-6 sm:p-10 shadow-lg relative overflow-hidden">
        
        {/* Left Side: Devoured Cake Graphic with 404 Stamp */}
        <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-gray-50 border border-border shadow-inner group">
          <Image
            src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=600&auto=format&fit=crop"
            alt="Devoured Chocolate Cake"
            fill
            priority
            className="object-cover group-hover:scale-103 transition-transform duration-500 opacity-90"
          />
          <div className="absolute inset-0 bg-black/10" />
          
          {/* Custom 404 Badge */}
          <div className="absolute bottom-6 right-6 bg-white border-2 border-primary-navy rounded-2xl px-5 py-3 text-center shadow-md animate-pulse">
            <span className="text-3xl font-ui font-black text-primary-navy tracking-tight block">404</span>
            <span className="text-[9px] font-ui font-extrabold uppercase tracking-widest text-[#D4AF37]">Out of Stock</span>
          </div>
        </div>

        {/* Right Side: Devoured Message & Action CTAs */}
        <div className="space-y-6 text-center md:text-left">
          <div>
            <span className="text-[10px] font-ui font-extrabold uppercase tracking-widest text-[#6E5700] bg-[#FFF4D6] px-3.5 py-1.5 rounded-full inline-block mb-3.5">
              Oops! A bit of a crumb...
            </span>
            
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-primary-navy leading-tight mb-3">
              This page has been devoured.
            </h1>
            
            <p className="text-xs sm:text-sm text-text-secondary font-sans leading-relaxed">
              We couldn't find the recipe for the page you're looking for. It might have been moved, renamed, or perhaps it was just too delicious to stay online!
            </p>
          </div>

          {/* Action CTAs using standard rounded rules */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="bg-accent-red hover:bg-[#D32F2F] text-white text-xs font-ui font-bold py-3.5 px-6 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-98"
            >
              <Home className="w-4 h-4" />
              <span>Back to Bakery Home</span>
            </Link>
            
            <Link
              href="/menu"
              className="border border-primary-navy text-primary-navy hover:bg-primary-navy/5 text-xs font-ui font-bold py-3.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-98"
            >
              <Flame className="w-4 h-4 text-warm-yellow fill-warm-yellow" />
              <span>View Today's Specials</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
