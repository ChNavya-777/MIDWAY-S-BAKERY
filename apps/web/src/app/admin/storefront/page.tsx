'use client';

import React, { useEffect, useState } from 'react';
import { 
  LayoutTemplate, 
  Loader2, 
  Save, 
  RefreshCw, 
  Sparkles, 
  Megaphone, 
  Image as ImageIcon,
  Star,
  Layers,
  ShoppingBag,
  Award,
  MessageSquare,
  Instagram,
  Plus,
  Trash2,
  ExternalLink,
  Check
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

interface CmsContent {
  announcement: {
    text: string;
  };
  hero: {
    backgroundImage: string;
    estText: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    button1Label: string;
    button1Link: string;
    button2Label: string;
    button2Link: string;
  };
  categoriesSection: {
    tag: string;
    title: string;
  };
  categories: Array<{
    id: string;
    name: string;
    image: string;
  }>;
  bestsellersSection: {
    tag: string;
    title: string;
    viewAllText: string;
  };
  festiveSection: {
    backgroundImage: string;
    tag: string;
    title: string;
    description: string;
    buttonLabel: string;
    buttonLink: string;
  };
  loyaltySection: {
    tag: string;
    title: string;
    description: string;
    buttonLabel: string;
    buttonLink: string;
  };
  testimonialSection: {
    rating: number;
    quote: string;
    customerImage: string;
    customerName: string;
    customerSubtitle: string;
  };
  instagramSection: {
    title: string;
    subtitle: string;
    images: string[];
  };
}

const DEFAULT_CONTENT: CmsContent = {
  announcement: {
    text: '🎉 Free delivery on all celebration cakes ordered this week!'
  },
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
  categories: [
    { id: 'celebration-cakes', name: 'Cakes', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAj2TSecuQnvQzeg-3BeMV82F_gLlKljydI4FflROwnDaqxI1pssyT_JCxf9HTMNOso0pJtxg0rn2NFOOIdIvbPdqtJSjzksQnm-AXSyjNS0nUuGt93i_O9mBUujA2a2IMvDCtiYbxy1HykGJeiSwdtALIHtfNcrIDwY3l0TW1FhsrBCOLWtFgcm3KEe1eEEUfDmnXDklFRgilO1fXi4_5ovLt7xjxiiwa7FNWie6MVjMWjCQphsOb0ocUOGW4TB-hPqmFblsvJ2g' },
    { id: 'cookies', name: 'Cookies', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBy0csQxBBTnB1tOmRu_AMjbouZYQU5vm8alzRwSMsBUM-hgoCigLdjJ51tHyYJXJL10Vx9S6_4c86yX-UuGr28LXcqkwZJhqULrg62fTkKw2OtxPjzHKJKqXiq8jbCqMQNQi4-b5TKgr4g3yQmMsbZDWqcRZUKhoSyC4voxDVPOPThR2tTNYdrsgem2qO5nLUesXN-blBb6OAIizFWDM-a35EQgrSIL00e_PBgCUYqnr8zAf5lTyI-o1HB2oz6ieCSzoALGE2Aag' },
    { id: 'savories', name: 'Savories', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnukNhPX4V6TOz0FYXTmopNgobfNOYRATWBkqvnsMa7CJgQ-csGUKAxjElTo7YnUKgb15wNkeu89Ewp5VGpM89CyOD9nZC5Izf3KCkMkPPDRLwqnyHiWbdIhrKUUNC5O6Z6GAmWizHjX_A4-Lcjm_oO-SzuFi4G1YJnOGRmLKy8t57SwFahVE1jmcqLeXoMrFNnK8dDAtExa41ScQkuR_glCwDXKKRbZ5BcWDiFY8onO_8n7LdneWBazx5q6OY2oRy37lezpFkaQ' },
    { id: 'gift-hampers', name: 'Gift Hampers', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdRoE8_F8poBagBhj5nDYs2jCK3PB9a2cn7nhpCTrlHazZM5yRU6JclFs6eNuIB-yMCmDwlau8t_UZW0NgqdlygsjPCtRfG-YnPIPBw82p2dA0ygw_k4jLpFwUi6OH6ZpLfFfbU_bqMNskaG9LyRVnf--NEidlGZiL84l5iMyVlnQs0Fw1V9AEibSERZh_kLY9OPLaWYZhn0p_VwvgboROAyIFT4CaBaqXffT_7Ftg8MGa5Glewt-z4RQ_-mOj6em0y2Bo6gUpsQ' }
  ],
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

type ActiveTabType = 'hero' | 'categories' | 'products' | 'promos' | 'testimonials' | 'instagram';

// Reusable premium image uploader and link input component
interface ImageInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

const ImageInput: React.FC<ImageInputProps> = ({ label, value, onChange }) => {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [localError, setLocalError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError('');
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setLocalError('Invalid format. Please upload PNG, JPG, JPEG, or WEBP.');
      return;
    }

    // Validate size (2MB = 2097152 bytes)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      setLocalError('File size exceeds the 2MB limit. Please choose a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onChange(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2 border border-black/5 bg-[#FAF7F2]/40 rounded-xl p-4">
      <div className="flex justify-between items-center">
        <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">{label}</label>
        <div className="flex bg-gray-150 bg-gray-100 rounded-lg p-0.5 text-[9px] font-bold">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded-md transition-all ${mode === 'upload' ? 'bg-white shadow-sm text-primary-navy' : 'text-gray-500'}`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 rounded-md transition-all ${mode === 'url' ? 'bg-white shadow-sm text-primary-navy' : 'text-gray-500'}`}
          >
            Enter Link
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div className="space-y-1.5">
          <input
            type="file"
            accept="image/png, image/jpeg, image/jpg, image/webp"
            onChange={handleFileChange}
            className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#170f7a]/10 file:text-[#170f7a] hover:file:bg-[#170f7a]/20 cursor-pointer"
          />
          <p className="text-[9px] text-gray-400 font-ui leading-normal">
            Acceptable: WebP, PNG, JPG, JPEG (Max Size: 2MB).
          </p>
        </div>
      ) : (
        <input
          type="url"
          value={value?.startsWith('data:image') ? '' : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full bg-white border border-[#e5e2dd] rounded-lg py-2 px-3 text-xs focus:outline-none"
        />
      )}

      {localError && (
        <p className="text-[10px] text-red-600 font-semibold mt-1">
          ⚠️ {localError}
        </p>
      )}

      {value && (
        <div className="mt-2 flex gap-3 items-center">
          <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-black/5 shrink-0 bg-white">
            <img 
              src={value} 
              alt="Preview" 
              className="object-cover w-full h-full"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] text-gray-400 font-mono truncate">
              {value.startsWith('data:image') ? 'Base64 Encoded Image Data' : value}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default function AdminStorefront() {
  const { token } = useAuthStore();
  const [content, setContent] = useState<CmsContent>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTabType>('hero');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  // Category list editor states
  const [newCatId, setNewCatId] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatImage, setNewCatImage] = useState('');

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const loadContent = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${apiUrl}/api/admin/cms/home`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data && Object.keys(data.data).length > 0) {
        const d = data.data;
        setContent({
          announcement: d.announcement || DEFAULT_CONTENT.announcement,
          hero: { ...DEFAULT_CONTENT.hero, ...d.hero },
          categoriesSection: { ...DEFAULT_CONTENT.categoriesSection, ...d.categoriesSection },
          categories: d.categories || DEFAULT_CONTENT.categories,
          bestsellersSection: { ...DEFAULT_CONTENT.bestsellersSection, ...d.bestsellersSection },
          festiveSection: { ...DEFAULT_CONTENT.festiveSection, ...d.festiveSection },
          loyaltySection: { ...DEFAULT_CONTENT.loyaltySection, ...d.loyaltySection },
          testimonialSection: { ...DEFAULT_CONTENT.testimonialSection, ...d.testimonialSection },
          instagramSection: { ...DEFAULT_CONTENT.instagramSection, ...d.instagramSection }
        });
      } else {
        setContent(DEFAULT_CONTENT);
      }
    } catch (err) {
      setError('Failed to reach backend server. Loaded local defaults.');
      setContent(DEFAULT_CONTENT);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, [token]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch(`${apiUrl}/api/admin/cms/home`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(content)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('Homepage CMS configurations saved successfully! Changes are live.');
        setShowSuccessPopup(true);
        setTimeout(() => {
          setShowSuccessPopup(false);
        }, 2000);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError(data.message || 'Failed to update storefront content');
      }
    } catch (err) {
      setError('Connection to backend server failed');
    } finally {
      setSaving(false);
    }
  };

  // Generic content handlers
  const handleAnnouncementChange = (val: string) => {
    setContent(prev => ({
      ...prev,
      announcement: { text: val }
    }));
  };

  const handleNestedChange = (section: keyof CmsContent, field: string, val: any) => {
    setContent(prev => ({
      ...prev,
      [section]: {
        ...(prev[section] as object),
        [field]: val
      }
    }));
  };

  // Category addition
  const handleAddCategory = () => {
    if (!newCatId || !newCatName || !newCatImage) {
      alert('Please fill out slug, name, and upload/provide an image for the category.');
      return;
    }
    const newCat = { id: newCatId.trim(), name: newCatName.trim(), image: newCatImage.trim() };
    setContent(prev => ({
      ...prev,
      categories: [...prev.categories, newCat]
    }));
    setNewCatId('');
    setNewCatName('');
    setNewCatImage('');
  };

  // Category removal
  const handleRemoveCategory = (id: string) => {
    setContent(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id)
    }));
  };

  // Instagram Image update helper
  const handleInstaImageChange = (index: number, val: string) => {
    const updatedImages = [...content.instagramSection.images];
    updatedImages[index] = val;
    handleNestedChange('instagramSection', 'images', updatedImages);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-[#170f7a] animate-spin" />
        <p className="text-sm text-text-secondary font-ui font-semibold animate-pulse">
          Loading modular homepage builder...
        </p>
      </div>
    );
  }

  const tabs: Array<{ id: ActiveTabType; label: string; icon: any }> = [
    { id: 'hero', label: 'Hero & Announcement', icon: Sparkles },
    { id: 'categories', label: 'Browse Categories', icon: Layers },
    { id: 'products', label: 'Signature Delights', icon: ShoppingBag },
    { id: 'promos', label: 'Promos & Loyalty', icon: Award },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
    { id: 'instagram', label: 'Instagram Gallery', icon: Instagram },
  ];

  return (
    <div className="space-y-6 max-w-6xl pb-16">
      {/* Dynamic Mid-Page Success Modal */}
      {showSuccessPopup && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full mx-4 shadow-2xl flex flex-col items-center text-center space-y-4 border border-[#e5e2dd]">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center border border-green-200">
              <Check className="w-8 h-8 text-green-600 animate-bounce" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif font-black text-xl text-primary-navy">Changes Saved!</h3>
              <p className="text-sm text-text-secondary">
                Your storefront edits are now live and synced in real-time.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-black text-primary-navy">Modular Storefront CMS</h1>
          <p className="text-text-secondary text-sm font-sans mt-1">
            Modify every word, image, tag, and action displayed on the main customer page. Realtime updates are broadcast immediately.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={loadContent} 
            className="flex items-center gap-1.5 px-4 py-2.5 border border-black/5 hover:bg-white bg-gray-50 text-gray-700 text-xs font-bold rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Revert Defaults
          </button>
        </div>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-4 rounded-xl shadow-sm flex items-center gap-2">
          <Check className="w-4 h-4 text-green-600 shrink-0" />
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl shadow-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 bg-white border border-[#e5e2dd] rounded-2xl p-4 space-y-1.5 h-fit shadow-sm">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-ui text-left text-xs uppercase tracking-wider font-bold transition-all ${
                  isActive 
                    ? 'bg-primary-navy text-white shadow-md' 
                    : 'text-text-secondary hover:bg-[#FAF7F2] hover:text-primary-navy'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className="lg:col-span-3 bg-white border border-[#e5e2dd] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          
          {/* TAB: HERO & ANNOUNCEMENT */}
          {activeTab === 'hero' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
                  <Megaphone className="w-5 h-5 text-[#fdcc15]" /> Announcement Alert
                </h3>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Banner Text</label>
                  <input 
                    type="text" 
                    value={content.announcement.text}
                    onChange={(e) => handleAnnouncementChange(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                    placeholder="e.g. Free shipping on all celebration cakes!"
                    required
                  />
                  <p className="text-[10px] text-gray-400 font-ui leading-normal">
                    Displayed dynamically at the very top of all public customer storefront pages. Leave empty to hide.
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
                  <Sparkles className="w-5 h-5 text-[#fdcc15]" /> Hero Landing Content
                </h3>
                
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Establishment Text</label>
                    <input 
                      type="text" 
                      value={content.hero.estText}
                      onChange={(e) => handleNestedChange('hero', 'estText', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                      required
                    />
                  </div>

                  <ImageInput 
                    label="Hero Background Image"
                    value={content.hero.backgroundImage}
                    onChange={(val) => handleNestedChange('hero', 'backgroundImage', val)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Hero Title (Line 1)</label>
                    <input 
                      type="text" 
                      value={content.hero.titleLine1}
                      onChange={(e) => handleNestedChange('hero', 'titleLine1', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Hero Title (Line 2 - Italic)</label>
                    <input 
                      type="text" 
                      value={content.hero.titleLine2}
                      onChange={(e) => handleNestedChange('hero', 'titleLine2', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Hero Subtitle Story</label>
                  <textarea 
                    value={content.hero.subtitle}
                    onChange={(e) => handleNestedChange('hero', 'subtitle', e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a] h-20 resize-none font-sans"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="border border-black/5 rounded-xl p-4 bg-[#FAF7F2]/40 space-y-3">
                    <span className="text-[10px] font-bold text-primary-navy uppercase tracking-wider block">Primary Action Button</span>
                    <div className="space-y-2">
                      <input 
                        type="text" 
                        placeholder="Button Label"
                        value={content.hero.button1Label}
                        onChange={(e) => handleNestedChange('hero', 'button1Label', e.target.value)}
                        className="w-full bg-white border border-[#e5e2dd] rounded-lg py-2 px-3 text-xs focus:outline-none"
                      />
                      <input 
                        type="text" 
                        placeholder="Link Destination (e.g. /menu)"
                        value={content.hero.button1Link}
                        onChange={(e) => handleNestedChange('hero', 'button1Link', e.target.value)}
                        className="w-full bg-white border border-[#e5e2dd] rounded-lg py-2 px-3 text-xs focus:outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="border border-black/5 rounded-xl p-4 bg-[#FAF7F2]/40 space-y-3">
                    <span className="text-[10px] font-bold text-primary-navy uppercase tracking-wider block">Secondary Action Button</span>
                    <div className="space-y-2">
                      <input 
                        type="text" 
                        placeholder="Button Label"
                        value={content.hero.button2Label}
                        onChange={(e) => handleNestedChange('hero', 'button2Label', e.target.value)}
                        className="w-full bg-white border border-[#e5e2dd] rounded-lg py-2 px-3 text-xs focus:outline-none"
                      />
                      <input 
                        type="text" 
                        placeholder="Link Destination"
                        value={content.hero.button2Link}
                        onChange={(e) => handleNestedChange('hero', 'button2Link', e.target.value)}
                        className="w-full bg-white border border-[#e5e2dd] rounded-lg py-2 px-3 text-xs focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: BROWSE CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
                  <Layers className="w-5 h-5 text-[#fdcc15]" /> Category Section Header
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Section Tag</label>
                    <input 
                      type="text" 
                      value={content.categoriesSection.tag}
                      onChange={(e) => handleNestedChange('categoriesSection', 'tag', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Section Headline</label>
                    <input 
                      type="text" 
                      value={content.categoriesSection.title}
                      onChange={(e) => handleNestedChange('categoriesSection', 'title', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Categories Curation items */}
              <div className="space-y-4 pt-4">
                <h4 className="text-xs font-bold text-black/50 uppercase tracking-widest font-ui">Showcase Categories Carousel List</h4>
                
                {/* Category creation form card */}
                <div className="p-4 border border-[#FFE089] bg-[#FFFDEE] rounded-2xl space-y-4">
                  <span className="text-[10px] font-bold text-primary-navy uppercase tracking-wider block">Add Showcase Category</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-black/50 uppercase">Category Slug (ID)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. cookies"
                        value={newCatId}
                        onChange={(e) => setNewCatId(e.target.value)}
                        className="w-full bg-white border border-[#e5e2dd] rounded-lg py-2 px-3 text-xs focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-black/50 uppercase">Display Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Premium Cookies"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        className="w-full bg-white border border-[#e5e2dd] rounded-lg py-2 px-3 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <ImageInput 
                      label="Category Image File / URL"
                      value={newCatImage}
                      onChange={setNewCatImage}
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button 
                      type="button" 
                      onClick={handleAddCategory}
                      className="bg-primary-navy text-white px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:scale-102 active:scale-98 transition-transform"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Category to List
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                  {content.categories.map((cat) => (
                    <div key={cat.id} className="flex gap-3 items-center p-3 border border-black/5 bg-[#FAF7F2]/50 rounded-xl relative group">
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-white relative shrink-0 border border-black/5">
                        <img src={cat.image} alt={cat.name} className="object-cover w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-bold text-xs text-primary-navy truncate">{cat.name}</h5>
                        <p className="text-[10px] text-gray-400 font-mono truncate">ID: {cat.id}</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveCategory(cat.id)}
                        className="text-gray-400 hover:text-red-500 absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove Category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SIGNATURE DELIGHTS */}
          {activeTab === 'products' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
                  <ShoppingBag className="w-5 h-5 text-[#fdcc15]" /> Signature Showcase Headers
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Section Tag</label>
                    <input 
                      type="text" 
                      value={content.bestsellersSection.tag}
                      onChange={(e) => handleNestedChange('bestsellersSection', 'tag', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Section Headline</label>
                    <input 
                      type="text" 
                      value={content.bestsellersSection.title}
                      onChange={(e) => handleNestedChange('bestsellersSection', 'title', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">View All Button Text</label>
                  <input 
                    type="text" 
                    value={content.bestsellersSection.viewAllText}
                    onChange={(e) => handleNestedChange('bestsellersSection', 'viewAllText', e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: PROMOS & LOYALTY */}
          {activeTab === 'promos' && (
            <div className="space-y-8 animate-fade-in">
              {/* Festive Promotion Hampers Banner */}
              <div className="space-y-4 border-b border-black/[0.03] pb-6">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#fdcc15]" /> Festive Hampers Campaign
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Campaign Tag</label>
                    <input 
                      type="text" 
                      value={content.festiveSection.tag}
                      onChange={(e) => handleNestedChange('festiveSection', 'tag', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Campaign Headline</label>
                    <input 
                      type="text" 
                      value={content.festiveSection.title}
                      onChange={(e) => handleNestedChange('festiveSection', 'title', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Description Content</label>
                  <textarea 
                    value={content.festiveSection.description}
                    onChange={(e) => handleNestedChange('festiveSection', 'description', e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none h-20 resize-none font-sans"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Button Text</label>
                    <input 
                      type="text" 
                      value={content.festiveSection.buttonLabel}
                      onChange={(e) => handleNestedChange('festiveSection', 'buttonLabel', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Button Destination Link</label>
                    <input 
                      type="text" 
                      value={content.festiveSection.buttonLink}
                      onChange={(e) => handleNestedChange('festiveSection', 'buttonLink', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none font-mono"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <ImageInput 
                    label="Festive Banner Background Image"
                    value={content.festiveSection.backgroundImage}
                    onChange={(val) => handleNestedChange('festiveSection', 'backgroundImage', val)}
                  />
                </div>
              </div>

              {/* Loyalty Club Section */}
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#fdcc15]" /> Loyalty Program Card
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Badge Tag</label>
                    <input 
                      type="text" 
                      value={content.loyaltySection.tag}
                      onChange={(e) => handleNestedChange('loyaltySection', 'tag', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Program Title</label>
                    <input 
                      type="text" 
                      value={content.loyaltySection.title}
                      onChange={(e) => handleNestedChange('loyaltySection', 'title', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Teaser Pitch Description</label>
                  <textarea 
                    value={content.loyaltySection.description}
                    onChange={(e) => handleNestedChange('loyaltySection', 'description', e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none h-20 resize-none font-sans"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Sign-up Action Button Label</label>
                    <input 
                      type="text" 
                      value={content.loyaltySection.buttonLabel}
                      onChange={(e) => handleNestedChange('loyaltySection', 'buttonLabel', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Destination Link</label>
                    <input 
                      type="text" 
                      value={content.loyaltySection.buttonLink}
                      onChange={(e) => handleNestedChange('loyaltySection', 'buttonLink', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none font-mono"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
                  <MessageSquare className="w-5 h-5 text-[#fdcc15]" /> Customer Testimonial Card
                </h3>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Star Rating (1 to 5)</label>
                  <div className="flex gap-2 items-center">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => handleNestedChange('testimonialSection', 'rating', n)}
                        className="focus:outline-none hover:scale-110 transition-transform"
                      >
                        <Star className={`w-6 h-6 ${n <= content.testimonialSection.rating ? 'fill-warm-yellow text-warm-yellow' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Customer Quote</label>
                  <textarea 
                    value={content.testimonialSection.quote}
                    onChange={(e) => handleNestedChange('testimonialSection', 'quote', e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none h-24 font-serif italic"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Customer Name</label>
                    <input 
                      type="text" 
                      value={content.testimonialSection.customerName}
                      onChange={(e) => handleNestedChange('testimonialSection', 'customerName', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none font-sans"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Customer Description/Subtitle</label>
                    <input 
                      type="text" 
                      value={content.testimonialSection.customerSubtitle}
                      onChange={(e) => handleNestedChange('testimonialSection', 'customerSubtitle', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <ImageInput 
                    label="Customer Profile Image File / URL"
                    value={content.testimonialSection.customerImage}
                    onChange={(val) => handleNestedChange('testimonialSection', 'customerImage', val)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: INSTAGRAM GALLERY */}
          {activeTab === 'instagram' && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
                  <Instagram className="w-5 h-5 text-[#fdcc15]" /> Instagram Feed Segment
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Feed Headline</label>
                    <input 
                      type="text" 
                      value={content.instagramSection.title}
                      onChange={(e) => handleNestedChange('instagramSection', 'title', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Feed Subheadline / Handle</label>
                    <input 
                      type="text" 
                      value={content.instagramSection.subtitle}
                      onChange={(e) => handleNestedChange('instagramSection', 'subtitle', e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-xl py-3 px-4 text-black text-sm focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui block">4 Featured Instagram Photos</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {content.instagramSection.images.map((imgUrl, idx) => (
                      <div key={idx} className="space-y-1">
                        <ImageInput 
                          label={`Instagram Photo Slot ${idx + 1}`}
                          value={imgUrl}
                          onChange={(val) => handleInstaImageChange(idx, val)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Submit Action Button */}
          <div className="pt-6 border-t border-black/[0.03] flex justify-end">
            <button 
              type="submit"
              disabled={saving}
              className="px-8 py-3.5 bg-primary-navy bg-[#170f7a] hover:bg-[#251b9e] text-white rounded-[24px] font-ui font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2 text-sm disabled:opacity-50"
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving CMS Changes...</>
              ) : (
                <><Save className="w-4 h-4" /> Save Content</>
              )}
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
