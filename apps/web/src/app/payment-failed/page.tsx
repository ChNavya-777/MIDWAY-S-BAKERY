'use client';

import React from 'react';
import Link from 'next/link';
import { XCircle, ShoppingBag, ArrowRight } from 'lucide-react';

export default function PaymentFailedPage() {
  return (
    <div className="w-full bg-[#FAF7F2] min-h-[80vh] flex items-center justify-center py-16 px-4">
      <div className="max-w-md w-full bg-white border border-border rounded-3xl p-8 text-center shadow-lg space-y-6">
        
        {/* Animated decline seal */}
        <div className="w-16 h-16 bg-red-50 border-2 border-red-100 text-accent-red rounded-full flex items-center justify-center mx-auto shadow-inner">
          <XCircle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-ui font-extrabold uppercase tracking-widest text-accent-red bg-red-50 px-3 py-1.5 rounded-full inline-block">
            Transaction Declined
          </span>
          <h1 className="text-2xl font-serif font-black text-primary-navy">
            Payment did not go through
          </h1>
          <p className="text-xs text-text-secondary font-sans leading-relaxed max-w-sm mx-auto">
            We were unable to verify your payment signature or complete the transaction. Your funds are safe—no amount has been charged to your card/UPI account.
          </p>
        </div>

        <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-border text-left space-y-2.5 text-xs font-sans">
          <h3 className="font-bold text-primary-navy">Common Solutions:</h3>
          <ul className="list-disc pl-4 space-y-1 text-text-secondary text-[11px] leading-relaxed">
            <li>Check if your bank server is temporarily offline</li>
            <li>Ensure correct UPI PIN or Card CVV was entered</li>
            <li>Ensure transaction limits on your app/card are not exceeded</li>
          </ul>
        </div>

        {/* Action CTAs */}
        <div className="flex flex-col gap-2 pt-2">
          <Link
            href="/checkout"
            className="w-full bg-primary-navy hover:bg-[#1E1B6B] text-white text-xs font-ui font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md active:scale-98"
          >
            <span>Retry checkout</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          
          <Link
            href="/cart"
            className="w-full border border-border text-text-secondary hover:text-primary-navy hover:bg-gray-50 text-xs font-ui font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Return to Shopping Bag</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
