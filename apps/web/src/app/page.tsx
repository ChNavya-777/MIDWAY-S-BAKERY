'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useCartStore } from '../stores/useCartStore';
import { useAuthStore } from '../stores/useAuthStore';
import { 
  Sparkles, 
  ShoppingBag, 
  ArrowRight, 
  Star, 
  Check,
  ChevronRight,
  ChevronLeft,
  ArrowDown
} from 'lucide-react';

import { useRealtime } from '../hooks/useRealtime';

const DEFAULT_HOME_CMS = {
  hero: {
    backgroundImage: "https://lh3.googleusercontent.com/aida/AP1WRLt_ZBmSvsUOr3H9Yn1TyiV1ktUOXLTRu8edGHDPsa2ktnRcKf6eE-sRPgEdG2Stu5arxv2ja0PGF5lQs_JXmAt-XKuay8eGaokgWga8AH1aVHiHNSpRsNddIWtesXfAiqbLU9PK9dGNbOH0OQEuJPTD_K633vo0OeA6kkioqYr0GwNHO3EEP-zHTg7JqkF8-DMRk37R-PljetaZhrX48TJlxMNE83ztZKnUrW82VwgfMvOcdUXveJSB",
    estText: "Est. 1924 • Hyderabad",
    titleLine1: "Delight in",
    titleLine2: "Every Drip",
    subtitle: "Experience the artisanal craft of Midways. A century of baking heritage captured in every luscious layer and velvet ganache.",
    button1Label: "Order Now",
    button1Link: "/menu",
    button2Label: "Customize Cake",
    button2Link: "/customize"
  },
  categoriesSection: {
    tag: "Curation",
    title: "Browse Our Kitchen"
  },
  bestsellersSection: {
    tag: "Our Pride",
    title: "Signature Delights",
    viewAllText: "View All"
  },
  festiveSection: {
    backgroundImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuAdRoE8_F8poBagBhj5nDYs2jCK3PB9a2cn7nhpCTrlHazZM5yRU6JclFs6eNuIB-yMCmDwlau8t_UZW0NgqdlygsjPCtRfG-YnPIPBw82p2dA0ygw_k4jLpFwUi6OH6ZpLfFfbU_bqMNskaG9LyRVnf--NEidlGZiL84l5iMyVlnQs0Fw1V9AEibSERZh_kLY9OPLaWYZhn0p_VwvgboROAyIFT4CaBaqXffT_7Ftg8MGa5Glewt-z4RQ_-mOj6em0y2Bo6gUpsQ",
    tag: "Festive Special",
    title: "The Golden Festive Box",
    description: "Celebrate with our exclusive limited-edition hampers. Hand-packed with premium truffles and royal saffron bakes.",
    buttonLabel: "Shop Collection",
    buttonLink: "/menu?category=gift-hampers"
  },
  loyaltySection: {
    tag: "Exclusive Member Club",
    title: "Join the Midways Club",
    description: "Earn 'Crumbs' on every order and unlock exclusive heritage recipes, early access, and birthday treats.",
    buttonLabel: "Sign Up Now",
    buttonLink: "/register"
  },
  testimonialSection: {
    rating: 5,
    quote: "The Walnut Heritage cake is like a time machine. It's exactly how I remember it from my childhood in Abids. Truly the soul of Hyderabad.",
    customerImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnukNhPX4V6TOz0FYXTmopNgobfNOYRATWBkqvnsMa7CJgQ-csGUKAxjElTo7YnUKgb15wNkeu89Ewp5VGpM89CyOD9nZC5Izf3KCkMkPPDRLwqnyHiWbdIhrKUUNC5O6Z6GAmWizHjX_A4-Lcjm_oO-SzuFi4G1YJnOGRmLKy8t57SwFahVE1jmcqLeXoMrFNnK8dDAtExa41ScQkuR_glCwDXKKRbZ5BcWDiFY8onO_8n7LdneWBazx5q6OY2oRy37lezpFkaQ",
    customerName: "Ananya Rao",
    customerSubtitle: "Loyal Member since 2012"
  },
  instagramSection: {
    title: "Follow the Sweet Life",
    subtitle: "Join our community @MidwaysBakery",
    images: [
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCnukNhPX4V6TOz0FYXTmopNgobfNOYRATWBkqvnsMa7CJgQ-csGUKAxjElTo7YnUKgb15wNkeu89Ewp5VGpM89CyOD9nZC5Izf3KCkMkPPDRLwqnyHiWbdIhrKUUNC5O6Z6GAmWizHjX_A4-Lcjm_oO-SzuFi4G1YJnOGRmLKy8t57SwFahVE1jmcqLeXoMrFNnK8dDAtExa41ScQkuR_glCwDXKKRbZ5BcWDiFY8onO_8n7LdneWBazx5q6OY2oRy37lezpFkaQ",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAj2TSecuQnvQzeg-3BeMV82F_gLlKljydI4FflROwnDaqxI1pssyT_JCxf9HTMNOso0pJtxg0rn2NFOOIdIvbPdqtJSjzksQnm-AXSyjNS0nUuGt93i_O9mBUujA2a2IMvDCtiYbxy1HykGJeiSwdtALIHtfNcrIDwY3l0TW1FhsrBCOLWtFgcm3KEe1eEEUfDmnXDklFRgilO1fXi4_5ovLt7xjxiiwa7FNWie6MVjMWjCQphsOb0ocUOGW4TB-hPqmFblsvJ2g",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBy0csQxBBTnB1tOmRu_AMjbouZYQU5vm8alzRwSMsBUM-hgoCigLdjJ51tHyYJXJL10Vx9S6_4c86yX-UuGr28LXcqkwZJhqULrg62fTkKw2OtxPjzHKJKqXiq8jbCqMQNQi4-b5TKgr4g3yQmMsbZDWqcRZUKhoSyC4voxDVPOPThR2tTNYdrsgem2qO5nLUesXN-blBb6OAIizFWDM-a35EQgrSIL00e_PBgCUYqnr8zAf5lTyI-o1HB2oz6ieCSzoALGE2Aag",
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD9QOsNX3vOQyNUANWHKwh6SnezF87DaJGSPlTTBWivqa5fHA6NOuYXKtgcyMReLa-Ci0Lz0CscPKY8kMCTrc29reU0zqPvzvapSZ6r5FopxqWjcnuy6tn2Kguvawy-tnJ4JcbTmhqGNawz6LpUrl6wStw93LfgC_QtBkEb5yJHEpPaxGh8DavIlkOWKnwWY9dd034CQLR2-zz-QFGIUVTyEE60Fz6AtDKbXbouA-mGC76FGVQJGwrlSlACHNpZIDdwFa8G4F6J4A"
    ]
  }
};

export default function Home() {
  const router = useRouter();
  const [bestsellers, setBestsellers] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [cmsContent, setCmsContent] = useState<any>(DEFAULT_HOME_CMS);

  const fetchHomeData = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    
    // Fetch products
    fetch(`${apiUrl}/api/products`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setBestsellers(data.data.slice(0, 4)); // Get first 4
        }
      })
      .catch(err => console.error(err));

    // Fetch dynamic storefront config
    fetch(`${apiUrl}/api/admin/cms/home`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data && Object.keys(data.data).length > 0) {
          const fetched = data.data;
          
          setCmsContent({
            hero: { ...DEFAULT_HOME_CMS.hero, ...fetched.hero },
            categoriesSection: { ...DEFAULT_HOME_CMS.categoriesSection, ...fetched.categoriesSection },
            bestsellersSection: { ...DEFAULT_HOME_CMS.bestsellersSection, ...fetched.bestsellersSection },
            festiveSection: { ...DEFAULT_HOME_CMS.festiveSection, ...fetched.festiveSection },
            loyaltySection: { ...DEFAULT_HOME_CMS.loyaltySection, ...fetched.loyaltySection },
            testimonialSection: { ...DEFAULT_HOME_CMS.testimonialSection, ...fetched.testimonialSection },
            instagramSection: { ...DEFAULT_HOME_CMS.instagramSection, ...fetched.instagramSection }
          });

          // If categories are custom defined in the cms, use them. Otherwise load defaults.
          if (fetched.categories && Array.isArray(fetched.categories) && fetched.categories.length > 0) {
            setCategories(fetched.categories);
          } else {
            // Fetch default list from fallback endpoint
            fetchDefaultCategories(apiUrl);
          }
        } else {
          fetchDefaultCategories(apiUrl);
        }
      })
      .catch(err => {
        console.error(err);
        fetchDefaultCategories(apiUrl);
      });
  };

  const fetchDefaultCategories = (apiUrl: string) => {
    fetch(`${apiUrl}/api/admin/cms/home_categories`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data && data.data.categories) {
          setCategories(data.data.categories);
        } else {
          // Hard fallback
          setCategories([
            { id: 'celebration-cakes', name: 'Cakes', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAj2TSecuQnvQzeg-3BeMV82F_gLlKljydI4FflROwnDaqxI1pssyT_JCxf9HTMNOso0pJtxg0rn2NFOOIdIvbPdqtJSjzksQnm-AXSyjNS0nUuGt93i_O9mBUujA2a2IMvDCtiYbxy1HykGJeiSwdtALIHtfNcrIDwY3l0TW1FhsrBCOLWtFgcm3KEe1eEEUfDmnXDklFRgilO1fXi4_5ovLt7xjxiiwa7FNWie6MVjMWjCQphsOb0ocUOGW4TB-hPqmFblsvJ2g' },
            { id: 'cookies', name: 'Cookies', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBy0csQxBBTnB1tOmRu_AMjbouZYQU5vm8alzRwSMsBUM-hgoCigLdjJ51tHyYJXJL10Vx9S6_4c86yX-UuGr28LXcqkwZJhqULrg62fTkKw2OtxPjzHKJKqXiq8jbCqMQNQi4-b5TKgr4g3yQmMsbZDWqcRZUKhoSyC4voxDVPOPThR2tTNYdrsgem2qO5nLUesXN-blBb6OAIizFWDM-a35EQgrSIL00e_PBgCUYqnr8zAf5lTyI-o1HB2oz6ieCSzoALGE2Aag' },
            { id: 'savories', name: 'Savories', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnukNhPX4V6TOz0FYXTmopNgobfNOYRATWBkqvnsMa7CJgQ-csGUKAxjElTo7YnUKgb15wNkeu89Ewp5VGpM89CyOD9nZC5Izf3KCkMkPPDRLwqnyHiWbdIhrKUUNC5O6Z6GAmWizHjX_A4-Lcjm_oO-SzuFi4G1YJnOGRmLKy8t57SwFahVE1jmcqLeXoMrFNnK8dDAtExa41ScQkuR_glCwDXKKRbZ5BcWDiFY8onO_8n7LdneWBazx5q6OY2oRy37lezpFkaQ' },
            { id: 'gift-hampers', name: 'Gift Hampers', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdRoE8_F8poBagBhj5nDYs2jCK3PB9a2cn7nhpCTrlHazZM5yRU6JclFs6eNuIB-yMCmDwlau8t_UZW0NgqdlygsjPCtRfG-YnPIPBw82p2dA0ygw_k4jLpFwUi6OH6ZpLfFfbU_bqMNskaG9LyRVnf--NEidlGZiL84l5iMyVlnQs0Fw1V9AEibSERZh_kLY9OPLaWYZhn0p_VwvgboROAyIFT4CaBaqXffT_7Ftg8MGa5Glewt-z4RQ_-mOj6em0y2Bo6gUpsQ' }
          ]);
        }
      })
      .catch(() => {
        setCategories([
          { id: 'celebration-cakes', name: 'Cakes', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAj2TSecuQnvQzeg-3BeMV82F_gLlKljydI4FflROwnDaqxI1pssyT_JCxf9HTMNOso0pJtxg0rn2NFOOIdIvbPdqtJSjzksQnm-AXSyjNS0nUuGt93i_O9mBUujA2a2IMvDCtiYbxy1HykGJeiSwdtALIHtfNcrIDwY3l0TW1FhsrBCOLWtFgcm3KEe1eEEUfDmnXDklFRgilO1fXi4_5ovLt7xjxiiwa7FNWie6MVjMWjCQphsOb0ocUOGW4TB-hPqmFblsvJ2g' },
          { id: 'cookies', name: 'Cookies', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBy0csQxBBTnB1tOmRu_AMjbouZYQU5vm8alzRwSMsBUM-hgoCigLdjJ51tHyYJXJL10Vx9S6_4c86yX-UuGr28LXcqkwZJhqULrg62fTkKw2OtxPjzHKJKqXiq8jbCqMQNQi4-b5TKgr4g3yQmMsbZDWqcRZUKhoSyC4voxDVPOPThR2tTNYdrsgem2qO5nLUesXN-blBb6OAIizFWDM-a35EQgrSIL00e_PBgCUYqnr8zAf5lTyI-o1HB2oz6ieCSzoALGE2Aag' },
          { id: 'savories', name: 'Savories', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnukNhPX4V6TOz0FYXTmopNgobfNOYRATWBkqvnsMa7CJgQ-csGUKAxjElTo7YnUKgb15wNkeu89Ewp5VGpM89CyOD9nZC5Izf3KCkMkPPDRLwqnyHiWbdIhrKUUNC5O6Z6GAmWizHjX_A4-Lcjm_oO-SzuFi4G1YJnOGRmLKy8t57SwFahVE1jmcqLeXoMrFNnK8dDAtExa41ScQkuR_glCwDXKKRbZ5BcWDiFY8onO_8n7LdneWBazx5q6OY2oRy37lezpFkaQ' },
          { id: 'gift-hampers', name: 'Gift Hampers', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdRoE8_F8poBagBhj5nDYs2jCK3PB9a2cn7nhpCTrlHazZM5yRU6JclFs6eNuIB-yMCmDwlau8t_UZW0NgqdlygsjPCtRfG-YnPIPBw82p2dA0ygw_k4jLpFwUi6OH6ZpLfFfbU_bqMNskaG9LyRVnf--NEidlGZiL84l5iMyVlnQs0Fw1V9AEibSERZh_kLY9OPLaWYZhn0p_VwvgboROAyIFT4CaBaqXffT_7Ftg8MGa5Glewt-z4RQ_-mOj6em0y2Bo6gUpsQ' }
        ]);
      });
  };
  
  useEffect(() => {
    fetchHomeData();
  }, []);

  // Listen to realtime events to reload without refreshing
  useRealtime(['catalog_changed', 'cms_changed'], () => {
    fetchHomeData();
  });
  
  const { addItem } = useCartStore();
  const { user } = useAuthStore();
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const checkAuthAndExecute = (onSuccess: () => void) => {
    if (!user) {
      router.push('/login?redirect=/');
      return;
    }
    onSuccess();
  };

  const handleQuickAdd = (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    checkAuthAndExecute(() => {
      addItem({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1,
        flavor: product.defaultFlavor || 'Classic Belgian',
        weight: product.defaultWeight || 1,
        isEggless: false,
        message: '',
      });

      setAddedProductId(product.id);
      setTimeout(() => setAddedProductId(null), 2000);
    });
  };

  return (
    <div className="w-full bg-[#FAF7F2] overflow-x-hidden">
      
      {/* 1. Cinematic Hero Section */}
      <section className="relative h-screen min-h-[650px] w-full flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={cmsContent.hero.backgroundImage}
            alt="Premium Chocolate Cake Hero Background"
            fill
            priority
            className="object-cover scale-105 animate-[zoom-slow_25s_infinite_alternate]"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/35 to-black/55 z-10" />
        </div>

        <div className="relative z-20 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto text-white mt-12">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/85 backdrop-blur-md text-white rounded-full animate-fade-in-up border border-white/10 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase font-ui">
                {cmsContent.hero.estText}
              </span>
            </div>
            
            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[1.1] text-white">
              {cmsContent.hero.titleLine1} <br />
              <span className="text-[#FFE089] italic font-normal">{cmsContent.hero.titleLine2}</span>
            </h1>
            
            <p className="text-sm sm:text-base md:text-lg text-white/90 font-sans font-light max-w-lg leading-relaxed">
              {cmsContent.hero.subtitle}
            </p>
            
            <div className="flex flex-wrap gap-4 pt-6">
              <button
                onClick={() => router.push(cmsContent.hero.button1Link)}
                className="px-10 py-4.5 bg-primary/95 backdrop-blur-md text-on-secondary-container font-ui font-extrabold rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all text-base border border-transparent hover:border-white/10"
              >
                {cmsContent.hero.button1Label}
              </button>
              
              <button
                onClick={() => checkAuthAndExecute(() => router.push(cmsContent.hero.button2Link))}
                className="px-10 py-4.5 bg-secondary/90 backdrop-blur-md border border-transparent/10 text-black font-ui font-extrabold rounded-full hover:bg-white/20 active:scale-95 transition-all text-base"
              >
                {cmsContent.hero.button2Label}
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 animate-bounce opacity-70 z-20 pointer-events-none">
          <span className="text-white text-[9px] uppercase tracking-[0.3em] font-ui font-bold">Scroll</span>
          <ArrowDown className="w-4 h-4 text-white" />
        </div>
      </section>

      {/* 2. Quick Categories Carousel */}
      <section className="py-24 bg-white border-b border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-secondary font-ui font-bold uppercase tracking-widest text-xs mb-2 block">
                {cmsContent.categoriesSection.tag}
              </span>
              <h2 className="text-3xl font-serif font-black text-primary-navy">
                {cmsContent.categoriesSection.title}
              </h2>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => alert('Slide left')}
                className="w-11 h-11 rounded-full border border-border flex items-center justify-center hover:bg-primary-navy hover:text-white transition-all text-text-secondary"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={() => alert('Slide right')}
                className="w-11 h-11 rounded-full border border-border flex items-center justify-center hover:bg-primary-navy hover:text-white transition-all text-text-secondary"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {categories.map((category, index) => (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                key={category.id}
                onClick={() => router.push(`/menu?category=${category.id}`)}
                className="group cursor-pointer flex flex-col items-center"
              >
                <div className="relative w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden mb-4 border border-border shadow-sm group-hover:shadow-md transition-all duration-300">
                  <Image 
                    src={category.image} 
                    alt={category.name} 
                    fill 
                    sizes="(max-width: 768px) 128px, 192px"
                    className="object-cover transition-transform duration-700 group-hover:scale-110" 
                    unoptimized
                  />
                </div>
                <h3 className="font-serif text-lg md:text-xl text-primary-navy group-hover:text-secondary-container transition-colors text-center">{category.name}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="py-24 bg-white relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <div>
              <span className="text-secondary-container font-ui text-sm uppercase tracking-widest font-bold mb-2 block">
                {cmsContent.bestsellersSection.tag}
              </span>
              <h2 className="text-4xl md:text-5xl font-serif text-primary-navy">
                {cmsContent.bestsellersSection.title}
              </h2>
            </div>
            <Link href="/menu" className="hidden md:flex items-center gap-2 text-primary-navy font-ui-button font-medium hover:text-secondary-container transition-colors group">
              {cmsContent.bestsellersSection.viewAllText} 
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {bestsellers.map((product) => (
              <div 
                key={product.id}
                className="group bg-white rounded-[16px] border border-black/5 overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-square w-full overflow-hidden bg-surface-container">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      unoptimized
                    />
                    
                    {product.tag && (
                      <div className="absolute top-4 left-4 z-10">
                        <span className={`px-3 py-1 rounded text-[10px] font-ui font-bold uppercase tracking-wider ${
                          product.tag.toLowerCase() === 'heritage' 
                            ? 'bg-tertiary-container text-white' 
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}>
                          {product.tag}
                        </span>
                      </div>
                    )}
                    
                    <button
                      onClick={(e) => handleQuickAdd(product, e)}
                      className="absolute bottom-4 right-4 w-12 h-12 bg-white hover:bg-primary-navy hover:text-white rounded-full flex items-center justify-center text-primary-navy opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 shadow-lg"
                    >
                      {addedProductId === product.id ? (
                        <Check className="w-5 h-5 text-green-500" />
                      ) : (
                        <ShoppingBag className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  
                  <div className="p-5">
                    <h3 className="font-serif font-bold text-lg text-primary-navy mb-1 group-hover:text-secondary transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-muted-foreground text-xs font-sans line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-black/5 mt-auto">
                  <span className="font-ui font-extrabold text-primary-navy text-base">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  
                  <Link 
                    href={`/product/${product.id}`}
                    className="text-[10px] font-ui uppercase tracking-widest font-bold text-secondary hover:text-primary-navy"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Festival Promotion Banner */}
      <section className="px-4 sm:px-6 lg:px-8 py-20 bg-white border-y border-black/5">
        <div className="max-w-7xl mx-auto w-full h-[500px] rounded-[32px] overflow-hidden relative group shadow-sm">
          <Image
            src={cmsContent.festiveSection.backgroundImage}
            alt="Festival hamper display background"
            fill
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-[4s]"
            unoptimized
          />
          <div className="absolute inset-0 bg-primary-navy/40 backdrop-blur-[1px] z-10" />
          
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-8 max-w-3xl mx-auto text-white">
            <span className="text-[#FFE089] font-ui font-bold tracking-[0.3em] uppercase text-xs mb-6 block border border-white/10 px-4 py-1.5 rounded-full bg-white/5 backdrop-blur-sm">
              {cmsContent.festiveSection.tag}
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl mb-6 leading-tight font-black text-white">
              {cmsContent.festiveSection.title}
            </h2>
            <p className="text-white/90 text-sm sm:text-base md:text-lg max-w-xl mb-10 font-sans font-light leading-relaxed">
              {cmsContent.festiveSection.description}
            </p>
            <button 
              onClick={() => router.push(cmsContent.festiveSection.buttonLink)}
              className="px-10 py-4 bg-secondary-container text-on-secondary-container font-ui font-bold rounded-full hover:shadow-xl hover:scale-105 transition-all text-sm uppercase tracking-wider"
            >
              {cmsContent.festiveSection.buttonLabel}
            </button>
          </div>
        </div>
      </section>

      {/* 5. Loyalty & Testimonials */}
      <section className="py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-stretch">
          
          {/* Loyalty Teaser Card */}
          <div className="bg-primary rounded-[24px] p-10 sm:p-12 text-white flex flex-col justify-between relative overflow-hidden group shadow-sm">
            <div className="relative z-10 space-y-6">
              <span className="text-xs uppercase tracking-widest text-[#FFE089] font-bold block">
                {cmsContent.loyaltySection.tag}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight max-w-md">
                {cmsContent.loyaltySection.title}
              </h2>
              <p className="text-white/85 text-sm font-sans font-light leading-relaxed max-w-sm">
                {cmsContent.loyaltySection.description}
              </p>
              
              <button 
                onClick={() => router.push(cmsContent.loyaltySection.buttonLink)}
                className="bg-white text-primary-navy px-8 py-3.5 rounded-full font-ui font-bold text-sm hover:bg-[#FFE089] hover:text-primary-navy transition-all shadow-md active:scale-95"
              >
                {cmsContent.loyaltySection.buttonLabel}
              </button>
            </div>
            
            <div className="absolute -bottom-10 -right-10 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-1000 select-none pointer-events-none">
              <span className="material-symbols-outlined text-[240px] text-white rotate-12">workspace_premium</span>
            </div>
          </div>

          {/* Testimonials Card */}
          <div className="flex flex-col justify-center bg-white border border-black/5 rounded-[24px] p-10 sm:p-12 shadow-sm">
            <div className="space-y-6">
              <div className="flex gap-1.5 text-secondary">
                {[...Array(cmsContent.testimonialSection.rating || 5)].map((_, idx) => (
                  <Star key={idx} className="w-5 h-5 fill-secondary text-secondary" />
                ))}
              </div>
              
              <blockquote className="font-serif text-2xl md:text-3xl italic text-primary-navy leading-snug">
                "{cmsContent.testimonialSection.quote}"
              </blockquote>
              
              <div className="flex items-center gap-4 pt-4 border-t border-black/5">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 border border-black/10 relative">
                  <Image 
                    alt={`Customer Profile - ${cmsContent.testimonialSection.customerName}`} 
                    fill
                    className="object-cover" 
                    src={cmsContent.testimonialSection.customerImage}
                    unoptimized
                  />
                </div>
                <div>
                  <p className="font-ui font-bold text-primary-navy text-sm">
                    {cmsContent.testimonialSection.customerName}
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground font-sans uppercase tracking-wider mt-0.5">
                    {cmsContent.testimonialSection.customerSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 6. Instagram Gallery */}
      <section className="py-24 bg-white border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-black text-primary-navy">
              {cmsContent.instagramSection.title}
            </h2>
            <p className="text-muted-foreground text-sm font-sans mt-2">
              {cmsContent.instagramSection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {cmsContent.instagramSection.images.map((imgUrl: string, idx: number) => (
              <div key={idx} className="aspect-square overflow-hidden rounded-[16px] group cursor-pointer relative shadow-sm border border-black/5 bg-gray-50">
                <Image 
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500" 
                  src={imgUrl}
                  alt={`Instagram photo ${idx + 1}`}
                  unoptimized
                />
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
