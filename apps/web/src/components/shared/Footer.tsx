'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Globe, Share2, Heart } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#FAF7F2] text-[#111111]/80 pt-16 pb-24 md:pb-12 border-t border-black/5 font-sans">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Left Column: Brand Info */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="inline-block">
              <Image 
                src="/logo.png" 
                alt="Midways Bakery Logo" 
                width={140} 
                height={42} 
                className="h-10 w-auto object-contain"
                unoptimized
              />
            </Link>
            <h3 className="text-base font-serif font-bold text-primary-navy">
              Midways Heritage
            </h3>
            <p className="text-xs leading-relaxed text-muted-foreground max-w-sm">
              For Delightful Sins. Handcrafting Hyderabad's finest cakes, gourmet pastries, and bespoke custom bakes since 2008. Every bite is an indulgent celebration of taste, quality, and heritage.
            </p>
            {/* Circular Social Outline Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a 
                href="https://midwaysbakery.com" 
                target="_blank"
                rel="noopener noreferrer"
                title="Website"
                className="p-2.5 rounded-full border border-primary-navy/20 text-primary-navy hover:bg-primary-navy hover:text-white hover:border-primary-navy transition-all"
              >
                <Globe className="w-4 h-4" />
              </a>
              <button 
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Midways - For Delightful Sins',
                      text: 'Check out Midways Bakery for handcrafted custom bakes and sourdough in Hyderabad!',
                      url: window.location.origin,
                    }).catch(console.error);
                  } else {
                    navigator.clipboard.writeText(window.location.origin);
                    alert('Store link copied to clipboard!');
                  }
                }}
                title="Share Store"
                className="p-2.5 rounded-full border border-primary-navy/20 text-primary-navy hover:bg-primary-navy hover:text-white hover:border-primary-navy transition-all"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => alert('Added Midways to your favorites!')}
                title="Like Store"
                className="p-2.5 rounded-full border border-primary-navy/20 text-primary-navy hover:bg-primary-navy hover:text-white hover:border-primary-navy transition-all"
              >
                <Heart className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column 1: Quick Links */}
          <div>
            <h4 className="text-xs font-ui font-bold text-primary-navy tracking-wider uppercase mb-4">
              Quick Links
            </h4>
            <ul className="space-y-3 text-xs font-ui">
              <li>
                <Link href="/faqs?tab=shipping" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Right Column 2: Connect */}
          <div>
            <h4 className="text-xs font-ui font-bold text-primary-navy tracking-wider uppercase mb-4">
              Connect
            </h4>
            <ul className="space-y-3 text-xs font-ui">
              <li>
                <Link href="/contact" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/contact?inquiry=corporate" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  Bulk Orders
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Right Column 3: Heritage & Support */}
          <div>
            <h4 className="text-xs font-ui font-bold text-primary-navy tracking-wider uppercase mb-4">
              Heritage & Help
            </h4>
            <ul className="space-y-3 text-xs font-ui">
              <li>
                <Link href="/about" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="hover:text-primary-navy hover:underline transition-colors text-muted-foreground">
                  FAQs & Help
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-secondary hover:underline transition-colors font-semibold text-primary-navy">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Centered Copyright Line */}
        <div className="border-t border-black/5 mt-16 pt-8 text-center text-xs text-muted-foreground font-ui">
          <p>© {currentYear} Midways Bakery. Crafting Heritage Since 2008.</p>
        </div>
      </div>
    </footer>
  );
}
