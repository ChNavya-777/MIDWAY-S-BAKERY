'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Award, Flame, ChefHat, Truck, Calendar, Sparkles, Quote } from 'lucide-react';

interface TimelineEvent {
  year: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
}

export default function AboutPage() {
  const [activeYear, setActiveYear] = useState<string>('2008');

  const timelineEvents: Record<string, TimelineEvent> = {
    '2008': {
      year: '2008',
      title: 'First Oven Spark',
      subtitle: 'The Abids Kitchen Begins',
      description: 'Founded on 12th November 2008 by Maryam Baig, Midways started as a single wood-fired stone oven in Abids, Hyderabad. Driven by a passion for traditional sourdoughs and authentic French pastries, our kitchen quickly became a neighborhood secret, filling the streets with the scent of caramelized sugar and fresh yeast.',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop',
    },
    '2015': {
      year: '2015',
      title: 'Branching Out',
      subtitle: 'Bringing Delightful Sins to Jubilee Hills',
      description: 'Expanding our footprint to Jubilee Hills and Banjara Hills, Midways evolved into a premium culinary boutique. We introduced Hyderabad to customized multi-tiered celebration cakes and innovative eggless baking techniques, setting new standards for premium quality and artistic cake design.',
      image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&auto=format&fit=crop',
    },
    'Today': {
      year: 'Today',
      title: 'Digital Heritage',
      subtitle: 'CMS-Driven Customization & Same-Day Logistics',
      description: 'Today, Midways blends twenty-first-century digital convenience with our age-old baking heritage. Our platform allows customers to customize bakes in real-time, backed by our central Abids kitchen and a pristine, temperature-controlled delivery fleet ensuring fresh delights across Hyderabad.',
      image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=800&auto=format&fit=crop',
    },
  };

  const currentEvent = timelineEvents[activeYear];

  const coreValues = [
    {
      icon: <Award className="w-8 h-8 text-premium-gold" />,
      title: 'Artisan Quality',
      desc: 'No preservatives, only pure butter, organic stone-ground flour, and imported Belgian chocolate.',
    },
    {
      icon: <Flame className="w-8 h-8 text-accent-red" />,
      title: 'Stone Oven Baked',
      desc: 'Our bread and croissants are baked on natural volcanic stones for that signature crisp crust.',
    },
    {
      icon: <ChefHat className="w-8 h-8 text-primary-navy" />,
      title: 'Ours, Cook',
      desc: 'Led by culinary masters crafting customized flavor matrices and fine sugar art.',
    },
    {
      icon: <Truck className="w-8 h-8 text-secondary" />,
      title: 'Pristine Delivery',
      desc: 'Cold-chain delivery vehicles keeping your customized cakes at a perfect 4°C during transit.',
    },
  ];

  return (
    <div className="flex-1 w-full bg-[#FAF7F2] pb-16">
      {/* 1. Story Banner Section */}
      <section className="relative w-full overflow-hidden bg-primary-navy py-20 lg:py-28 text-white">
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 opacity-15 grid grid-cols-3 md:grid-cols-4 gap-4 p-4 pointer-events-none">
          <div className="relative h-full rounded-lg overflow-hidden bg-white/20">
            <Image
              src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=300&auto=format&fit=crop"
              alt="Dough prep"
              fill
              className="object-cover grayscale"
            />
          </div>
          <div className="relative h-full rounded-lg overflow-hidden bg-white/20">
            <Image
              src="https://images.unsplash.com/photo-1581333100576-b73b036139f4?q=80&w=300&auto=format&fit=crop"
              alt="Stone oven"
              fill
              className="object-cover grayscale"
            />
          </div>
          <div className="relative h-full rounded-lg overflow-hidden bg-white/20">
            <Image
              src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=300&auto=format&fit=crop"
              alt="Croissants baking"
              fill
              className="object-cover grayscale"
            />
          </div>
          <div className="hidden md:block relative h-full rounded-lg overflow-hidden bg-white/20">
            <Image
              src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=300&auto=format&fit=crop"
              alt="Bespoke cake"
              fill
              className="object-cover grayscale"
            />
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-ui tracking-widest uppercase text-premium-gold mb-6 border border-white/10">
            <Calendar className="w-3.5 h-3.5" />
            <span>Since 12 NOV 2008</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-white mb-6 leading-tight max-w-3xl mx-auto">
            A Legacy of <br /><span className="text-warm-yellow italic font-normal">Delightful Sins</span>
          </h1>
          <p className="text-lg md:text-xl font-sans text-white/80 max-w-2xl mx-auto leading-relaxed">
            Crafting premium gourmet pastries, sourdoughs, and customized celebration cakes for Hyderabad's finest palettes since 2008.
          </p>
        </div>
      </section>

      {/* 2. Flourishing Journey Timeline Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 md:mt-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary-navy mb-4">
            Our Flourishing Journey
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto font-sans">
            Click on each milestone node to traverse our timeline and experience our growth.
          </p>
        </div>

        {/* Timeline Navigation */}
        <div className="relative flex justify-between items-center max-w-3xl mx-auto mb-12">
          {/* Connecting Line */}
          <div className="absolute left-0 right-0 h-1 bg-primary-navy/10 top-1/2 -translate-y-1/2 z-0" />
          <div 
            className="absolute left-0 h-1 bg-primary-navy top-1/2 -translate-y-1/2 transition-all duration-500 z-0"
            style={{
              width: activeYear === '2008' ? '0%' : activeYear === '2015' ? '50%' : '100%',
            }}
          />

          {['2008', '2015', 'Today'].map((year) => (
            <button
              key={year}
              onClick={() => setActiveYear(year)}
              className={`relative z-10 w-16 h-16 rounded-full flex flex-col items-center justify-center font-ui text-sm font-bold border-2 transition-all duration-300 ${
                activeYear === year
                  ? 'bg-primary-navy text-white border-primary-navy scale-110 shadow-lg'
                  : 'bg-white text-primary-navy border-primary-navy/20 hover:border-primary-navy'
              }`}
            >
              <span>{year}</span>
            </button>
          ))}
        </div>

        {/* Timeline Content Block */}
        <div className="bg-white rounded-[16px] shadow-sm border border-black/5 overflow-hidden transition-all duration-500 hover:shadow-md max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="relative h-64 md:h-auto min-h-[300px]">
              <Image
                src={currentEvent.image}
                alt={currentEvent.title}
                fill
                className="object-cover animate-fade-in"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent md:hidden" />
              <div className="absolute bottom-4 left-4 text-white md:hidden">
                <span className="text-xs uppercase tracking-widest text-warm-yellow font-ui">
                  {currentEvent.year} Milestone
                </span>
                <h3 className="text-lg font-serif font-bold">{currentEvent.title}</h3>
              </div>
            </div>
            <div className="p-8 md:p-12 flex flex-col justify-center bg-white">
              <span className="hidden md:inline-block text-xs uppercase tracking-widest text-secondary font-bold font-ui mb-2">
                {currentEvent.year} Milestone
              </span>
              <h3 className="hidden md:block text-2xl lg:text-3xl font-serif font-bold text-primary-navy mb-1">
                {currentEvent.title}
              </h3>
              <p className="text-sm font-ui text-premium-gold font-medium tracking-wide uppercase mb-4">
                {currentEvent.subtitle}
              </p>
              <p className="text-sm md:text-base text-muted-foreground font-sans leading-relaxed">
                {currentEvent.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Aesthetic Icon / Core Values Row */}
      <section className="bg-white/60 border-y border-black/5 py-16 mt-20 md:mt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {coreValues.map((value, i) => (
              <div key={i} className="flex flex-col items-center text-center p-4">
                <div className="w-16 h-16 rounded-[24px] bg-[#FAF7F2] flex items-center justify-center shadow-sm border border-black/5 mb-4">
                  {value.icon}
                </div>
                <h4 className="text-lg font-serif font-semibold text-primary-navy mb-2">
                  {value.title}
                </h4>
                <p className="text-xs md:text-sm text-muted-foreground font-sans max-w-xs leading-relaxed">
                  {value.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Quote Section (Founder) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 md:mt-28">
        <div className="bg-primary-navy/5 rounded-[16px] border border-primary-navy/10 p-8 md:p-12 relative overflow-hidden">
          <div className="absolute right-4 top-4 opacity-5 pointer-events-none">
            <Quote className="w-40 h-40 text-primary-navy" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center relative z-10">
            <div className="flex flex-col items-center text-center md:text-left md:items-start col-span-1">
              <div className="relative w-36 h-36 rounded-full overflow-hidden border-4 border-white shadow-md mb-4 bg-white">
                <Image
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=300&auto=format&fit=crop"
                  alt="Maryam Baig - Founder"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <h4 className="text-lg font-serif font-bold text-primary-navy">Maryam Baig</h4>
              <p className="text-xs text-premium-gold font-ui uppercase tracking-wider font-semibold">Founder & Pastry Architect</p>
            </div>
            <div className="col-span-2 flex flex-col justify-center">
              <span className="text-primary-navy opacity-30 text-5xl font-serif leading-none mb-2">“</span>
              <p className="text-base md:text-lg font-sans text-primary-navy/90 italic leading-relaxed mb-4">
                Midways was founded on a simple philosophy: bakes should be delicious, elegant, and completely custom-tailored to the stories our customers wish to share. We don't just bake cakes; we craft edible moments of pure celebration and delightful sin.
              </p>
              <div className="flex justify-end">
                <span className="font-serif text-xl italic text-primary-navy font-semibold">Maryam Baig</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
