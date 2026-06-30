'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, CheckCircle2, Clock } from 'lucide-react';

export default function ContactPage() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    inquiryType: 'celebration-cake',
    message: ''
  });

  const branches = [
    {
      name: 'Abids Central Kitchen',
      type: 'Original Heritage Kitchen',
      address: 'Door No. 4-1-829, Palace Road, Abids, Hyderabad, 500001',
      phone: '+91 40 4829 1001',
      hours: '5:00 AM - 10:00 PM',
      directions: 'https://maps.google.com'
    },
    {
      name: 'Jubilee Hills Boutique',
      type: 'Flagship Experience Center',
      address: 'Road No. 36, Near Metro Pillar 1642, Jubilee Hills, Hyderabad, 500033',
      phone: '+91 40 4829 1002',
      hours: '9:00 AM - 11:30 PM',
      directions: 'https://maps.google.com'
    },
    {
      name: 'Banjara Hills Lounge',
      type: 'Dessert & Sourdough Lounge',
      address: 'Road No. 12, Opposite Heritage Heights, Banjara Hills, Hyderabad, 500034',
      phone: '+91 40 4829 1003',
      hours: '8:00 AM - 11:00 PM',
      directions: 'https://maps.google.com'
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert('Please fill in your name and phone number.');
      return;
    }
    setFormSubmitted(true);
    setTimeout(() => {
      setFormData({ name: '', phone: '', inquiryType: 'celebration-cake', message: '' });
    }, 4000);
  };

  return (
    <div className="flex-1 w-full bg-[#FAF7F2] pb-16">
      {/* 1. Header Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary-navy mb-4 leading-tight">
          Let's Talk <span className="text-secondary italic font-normal">Heritage & Sourdough</span>
        </h1>
        <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto font-sans">
          Whether you are looking to customize a four-tier wedding cake, discuss a bulk catering corporate order, or simply ask about our sourdough starters, our team is here for you.
        </p>

        {/* Quick Contact Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
          <a
            href="tel:+914048291029"
            className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-[24px] border border-black/5 hover:border-primary-navy shadow-sm transition-all text-sm font-ui text-primary-navy font-semibold"
          >
            <Phone className="w-4 h-4 text-secondary" />
            <span>Call Heritage Desk (+91 40 4829 1029)</span>
          </a>
          <a
            href="mailto:orders@midwaysbakery.com"
            className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-[24px] border border-black/5 hover:border-primary-navy shadow-sm transition-all text-sm font-ui text-primary-navy font-semibold"
          >
            <Mail className="w-4 h-4 text-accent-red" />
            <span>Email Orders Desk</span>
          </a>
        </div>
      </section>

      {/* 2. Hyderabad Branches Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <h2 className="text-2xl font-serif font-bold text-primary-navy mb-6 text-center md:text-left">
          Our Hyderabad Boutiques
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {branches.map((branch, idx) => (
            <div
              key={idx}
              className="bg-white rounded-[16px] border border-black/5 p-6 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] uppercase font-ui tracking-wider font-bold text-premium-gold block mb-1">
                  {branch.type}
                </span>
                <h3 className="text-lg font-serif font-bold text-primary-navy mb-4">
                  {branch.name}
                </h3>
                
                <div className="space-y-3 text-xs md:text-sm text-muted-foreground font-sans">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-primary-navy flex-shrink-0 mt-0.5" />
                    <span>{branch.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary-navy flex-shrink-0" />
                    <span>{branch.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary-navy flex-shrink-0" />
                    <span>{branch.hours}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-black/5">
                <a
                  href={branch.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center block text-xs font-ui font-bold text-primary-navy hover:text-secondary uppercase tracking-widest"
                >
                  Get Directions
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Interactive Catering Inquiries & Stylized Map Panel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 md:mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
          
          {/* Catering Inquiry Form */}
          <div className="bg-white rounded-[16px] border border-black/5 p-8 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-serif font-bold text-primary-navy mb-2">
                Catering & Custom Bakes
              </h2>
              <p className="text-xs md:text-sm text-muted-foreground font-sans mb-6">
                Planning a wedding, corporate gala, or custom birthday party? Send us details and our pastry designers will reach out.
              </p>

              {formSubmitted ? (
                <div className="bg-green-50 border border-green-200 text-green-800 rounded-[16px] p-6 flex flex-col items-center text-center my-6">
                  <CheckCircle2 className="w-12 h-12 text-green-600 mb-3 animate-bounce" />
                  <h3 className="font-serif font-bold text-lg mb-1">Inquiry Received</h3>
                  <p className="text-xs font-sans text-green-700/80">
                    Thank you, {formData.name || 'friend'}! Our lead pastry designer will contact you at {formData.phone || 'your phone number'} within 4 hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-ui font-semibold text-muted-foreground mb-1">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Rohan Kumar"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-[16px] bg-[#FAF7F2] border border-transparent focus:border-primary-navy focus:bg-white outline-none transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-ui font-semibold text-muted-foreground mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g., 9876543210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-[16px] bg-[#FAF7F2] border border-transparent focus:border-primary-navy focus:bg-white outline-none transition-all font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-ui font-semibold text-muted-foreground mb-1">
                      Inquiry Category
                    </label>
                    <select
                      value={formData.inquiryType}
                      onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-[16px] bg-[#FAF7F2] border border-transparent focus:border-primary-navy focus:bg-white outline-none transition-all font-sans appearance-none"
                    >
                      <option value="celebration-cake">Custom Celebration Cake (Multi-Tier)</option>
                      <option value="corporate-gifting">Corporate Breads & Gifting Box</option>
                      <option value="wedding-desserts">Wedding Dessert Bar Catering</option>
                      <option value="sourdough-bulk">Bulk Sourdough & Pastry Supply</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-ui font-semibold text-muted-foreground mb-1">
                      Message / Special requests
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Tell us about guest count, flavors, and date of the event..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-[16px] bg-[#FAF7F2] border border-transparent focus:border-primary-navy focus:bg-white outline-none transition-all font-sans resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-accent-red hover:bg-red-600 text-white font-ui font-bold text-sm py-3 px-6 rounded-[24px] shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Inquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Stylized Kitchen Map */}
          <div className="bg-[#1C1C19] rounded-[16px] border border-black/10 overflow-hidden flex flex-col justify-between text-white relative min-h-[400px]">
            {/* Dark Styled Map Overlay Graphic */}
            <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
            
            {/* Visual Map Content */}
            <div className="relative flex-1 flex flex-col items-center justify-center p-8 z-10 text-center">
              {/* Simulated Map Markers & Routes */}
              <div className="relative w-64 h-64 border border-white/10 rounded-full flex items-center justify-center">
                <div className="absolute w-48 h-48 border border-white/5 rounded-full" />
                <div className="absolute w-32 h-32 border border-white/5 rounded-full" />
                
                {/* Branches Markers */}
                <div className="absolute top-1/4 left-1/4 flex flex-col items-center">
                  <div className="w-3 h-3 bg-premium-gold rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
                  <span className="text-[9px] text-white/50 mt-1 font-mono">Jubilee Hills</span>
                </div>
                
                <div className="absolute bottom-1/3 right-1/4 flex flex-col items-center">
                  <div className="w-3 h-3 bg-premium-gold rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
                  <span className="text-[9px] text-white/50 mt-1 font-mono">Banjara Hills</span>
                </div>

                {/* Abids Central Kitchen Highlight */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  {/* Flashing Green Baking Signal */}
                  <div className="relative flex h-5 w-5 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.8)]"></span>
                  </div>
                  <span className="text-xs font-serif font-bold text-white mt-2">Central Abids Kitchen</span>
                  <span className="text-[9px] text-green-400 font-mono tracking-widest uppercase mt-0.5">Live Baking</span>
                </div>
              </div>
            </div>

            {/* Bottom Status Details */}
            <div className="bg-black/30 border-t border-white/10 p-6 z-10">
              <div className="flex items-center justify-between text-xs font-mono text-white/60 mb-2">
                <span>SYSTEM STATE: ACTIVE</span>
                <span className="text-green-400">● ONLINE</span>
              </div>
              <p className="text-xs text-white/80 font-sans leading-relaxed">
                Our central kitchen in Abids coordinates all orders. The pulsing green dot signifies live baking and customization dispatch operations currently underway.
              </p>
            </div>
          </div>
          
        </div>
      </section>
    </div>
  );
}
