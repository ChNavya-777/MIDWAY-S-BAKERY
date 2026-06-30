'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, ChevronDown, HelpCircle, PhoneCall, HelpCircle as HelpIcon, ArrowRight } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqCategory {
  id: string;
  title: string;
  items: FaqItem[];
}

export default function FaqsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  const faqCategories: FaqCategory[] = [
    {
      id: 'shipping',
      title: 'Delivery & Shipping',
      items: [
        {
          question: 'Do you deliver across all of Hyderabad?',
          answer: 'Yes, we cover a radius of 25km from our Abids central kitchen, including HITEC City, Jubilee Hills, Gachibowli, Secunderabad, Begumpet, and surrounding suburbs.'
        },
        {
          question: 'Can I schedule a specific time for my delivery?',
          answer: 'Absolutely. During checkout, you can select any of our hourly delivery slots between 8:00 AM and 10:00 PM. We suggest scheduling delivery 1-2 hours before your event.'
        },
        {
          question: 'How are custom multi-tier cakes shipped?',
          answer: 'We transport custom cakes in specialized, temperature-controlled delivery vehicles kept at a constant 4°C. Our drivers are trained in carrying delicate desserts safely.'
        }
      ]
    },
    {
      id: 'custom-bakes',
      title: 'Custom Bakes & Gifting',
      items: [
        {
          question: 'How far in advance should I place my order for a customized cake?',
          answer: 'For standard custom bakes, 24 to 48 hours is perfect. For heavy multi-tier celebration or wedding cakes, we recommend booking at least 5 to 7 days in advance.'
        },
        {
          question: 'Do you provide 100% eggless customization options?',
          answer: 'Yes, we take dietary options very seriously. Almost all of our celebration cakes and custom toppings can be ordered as 100% eggless, baked with dedicated, separate utensils.'
        },
        {
          question: 'Can you match my event color scheme or theme?',
          answer: 'Yes! You can upload theme references in our Cake Builder, and our pastry designers will coordinate colors closely. We can match specific color descriptions or invitation styles.'
        }
      ]
    },
    {
      id: 'payments',
      title: 'Payments',
      items: [
        {
          question: 'Which payment methods do you accept?',
          answer: 'We accept all major Credit/Debit Cards (Visa, MasterCard, RuPay), UPI (Google Pay, PhonePe, Paytm), and NetBanking. Payments are secured and processed via Razorpay.'
        },
        {
          question: 'Are my payments secure?',
          answer: 'Yes, all transactions are processed through Razorpay’s PCI-DSS compliant checkout with AES-256 encryption. We never store your card or bank account details.'
        },
        {
          question: 'Do you accept cash on delivery (COD)?',
          answer: 'To ensure ingredients are allocated fresh and custom designs are finalized, we only accept secure online pre-payments. We do not support cash on delivery.'
        }
      ]
    },
    {
      id: 'refunds',
      title: 'Refunds & Returns',
      items: [
        {
          question: 'What is your cancellation policy?',
          answer: 'You can cancel standard orders up to 24 hours before your delivery slot for a full refund. Custom celebration cakes cannot be cancelled within 48 hours as their materials are pre-sourced.'
        },
        {
          question: 'What happens if my cake arrives damaged?',
          answer: 'In the extremely rare event of transit damage, take a photo and contact our Support Desk or call us instantly. We will dispatch a priority correction or issue a full refund.'
        },
        {
          question: 'How long do refunds take to reflect in my account?',
          answer: 'Verified refunds are credited back to your original source of payment within 3 to 5 working days, depending on your bank\'s processing cycles.'
        }
      ]
    }
  ];

  const handleToggle = (categoryId: string, itemIdx: number) => {
    const key = `${categoryId}-${itemIdx}`;
    setOpenIndex(openIndex === key ? null : key);
  };

  // Filter FAQs based on search query
  const filteredCategories = faqCategories.map(category => {
    const filteredItems = category.items.filter(
      item =>
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return { ...category, items: filteredItems };
  }).filter(category => category.items.length > 0);

  return (
    <div className="flex-1 w-full bg-[#FAF7F2] pb-16">
      {/* 1. Header Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary-navy mb-4 leading-tight">
          Frequently Asked <span className="text-secondary italic font-normal">Questions</span>
        </h1>
        <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto font-sans mb-8">
          Find instant answers to common questions about customization, ordering, payment gateways, and delivery schedules.
        </p>

        {/* Central Search Input Field */}
        <div className="max-w-xl mx-auto relative">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-muted-foreground" />
          </div>
          <input
            type="text"
            placeholder="Search FAQs (e.g., eggless, delivery, refund)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-[24px] bg-white border border-black/5 focus:border-primary-navy shadow-sm outline-none transition-all font-sans text-sm"
          />
        </div>
      </section>

      {/* 2. Collapsible Accordions Categories */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-10">
        {filteredCategories.length > 0 ? (
          filteredCategories.map((category) => (
            <div key={category.id} className="space-y-3">
              <h2 className="text-lg font-serif font-bold text-primary-navy border-b border-black/5 pb-2 uppercase tracking-wider text-[13px]">
                {category.title}
              </h2>
              <div className="space-y-3">
                {category.items.map((item, itemIdx) => {
                  const itemKey = `${category.id}-${itemIdx}`;
                  const isOpen = openIndex === itemKey;
                  return (
                    <div
                      key={itemIdx}
                      className="bg-white rounded-[16px] border border-black/5 overflow-hidden transition-all hover:border-black/10"
                    >
                      <button
                        onClick={() => handleToggle(category.id, itemIdx)}
                        className="w-full flex items-center justify-between p-5 text-left font-sans text-sm md:text-base font-semibold text-primary-navy focus:outline-none"
                      >
                        <span className="pr-4">{item.question}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform duration-300 ${
                            isOpen ? 'transform rotate-180' : ''
                          }`}
                        />
                      </button>
                      
                      <div
                        className={`transition-all duration-300 ease-in-out overflow-hidden ${
                          isOpen ? 'max-h-[500px] border-t border-black/5' : 'max-h-0'
                        }`}
                      >
                        <p className="p-5 text-xs md:text-sm text-muted-foreground leading-relaxed font-sans bg-[#FAF7F2]/30">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-[16px] border border-black/5 p-6">
            <HelpCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-sans text-muted-foreground">
              No matching FAQs found for "{searchQuery}". Try searching other terms like "eggless", "refund", or "shipping".
            </p>
          </div>
        )}
      </section>

      {/* 3. Still Have Questions Banner */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 md:mt-24">
        <div className="bg-primary-navy rounded-[16px] p-8 md:p-12 text-white relative overflow-hidden text-center md:text-left flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="relative z-10">
            <h3 className="text-xl md:text-2xl font-serif font-bold mb-2">
              Still Have Questions?
            </h3>
            <p className="text-xs md:text-sm text-white/80 font-sans max-w-md">
              Our support team is available 7 days a week from 8:00 AM to 10:00 PM to help you with customized cake planning or issues.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-4 relative z-10">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-accent-red hover:bg-red-600 text-white text-xs md:text-sm font-ui font-bold px-6 py-3 rounded-[24px] shadow-sm transition-all"
            >
              <span>Contact Support</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="tel:+914048291029"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs md:text-sm font-ui font-bold px-6 py-3 rounded-[24px] border border-white/10 transition-all"
            >
              <PhoneCall className="w-4 h-4 text-warm-yellow" />
              <span>Call Heritage Desk</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
