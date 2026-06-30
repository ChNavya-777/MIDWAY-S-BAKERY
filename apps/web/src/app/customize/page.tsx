'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCustomCakeStore } from '../../stores/useCustomCakeStore';
import { useCartStore } from '../../stores/useCartStore';
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  Award, 
  ShieldCheck, 
  Check, 
  Upload, 
  Trash2, 
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  X,
  ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CustomOption {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  icon?: string;
}

interface CustomizerCatalog {
  occasions: CustomOption[];
  shapes: CustomOption[];
  flavors: CustomOption[];
  creams: CustomOption[];
  themes: CustomOption[];
}

// Client Fallback options matching seed database
const FALLBACK_CATALOG: CustomizerCatalog = {
  occasions: [
    { id: 'birthday', name: 'Birthday', description: 'Fun and celebratory', price: 0 },
    { id: 'anniversary', name: 'Anniversary', description: 'Romantic milestones', price: 0 },
    { id: 'wedding', name: 'Wedding', description: 'Grand and elegant', price: 0 },
    { id: 'other', name: 'Other', description: 'Custom events', price: 0 }
  ],
  shapes: [
    { id: 'round', name: 'Classic Round', description: 'Timeless & Versatile', price: 1200, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=350&auto=format&fit=crop' },
    { id: 'heart', name: 'Romance Heart', description: 'Perfect for Two', price: 1500, image: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?q=80&w=350&auto=format&fit=crop' },
    { id: 'square', name: 'Modern Square', description: 'Sleek & Chic', price: 1400, image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=350&auto=format&fit=crop' }
  ],
  flavors: [
    { id: 'truffle', name: 'Belgian Dark Truffle', description: '85% Cocoa intensity with a silky finish.', price: 0, image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=350&auto=format&fit=crop' },
    { id: 'vanilla', name: 'Madagascar Vanilla', description: 'Infused with premium Bourbon vanilla.', price: 450, image: 'https://images.unsplash.com/photo-1464305795204-6f5bfee7afd6?q=80&w=350&auto=format&fit=crop' },
    { id: 'pistachio', name: 'Exotic Pistachio', description: 'Heritage saffron and roasted nuts.', price: 850, image: 'https://images.unsplash.com/photo-1534432127792-6ee29f6d6120?q=80&w=350&auto=format&fit=crop' }
  ],
  creams: [
    { id: 'ganache', name: 'Whipped Ganache', description: 'Velvety air-whipped chocolate.', price: 300 },
    { id: 'buttercream', name: 'Silky Buttercream', description: 'Classic, smooth traditional frosting.', price: 0 },
    { id: 'compote', name: 'Fresh Fruit Compote', description: 'Zesty seasonal berries cooked into syrup.', price: 500 }
  ],
  themes: [
    { id: 'minimalist', name: 'Minimalist', description: 'Clean lines & subtle elegance', price: 800, image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=350&auto=format&fit=crop' },
    { id: 'floral', name: 'Floral', description: 'Romantic botanical designs', price: 1000, image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13636?q=80&w=350&auto=format&fit=crop' },
    { id: 'abstract', name: 'Abstract', description: 'Modern artistic expressions', price: 1200, image: 'https://images.unsplash.com/photo-1562266648-9dfc972bd388?q=80&w=350&auto=format&fit=crop' },
    { id: 'character', name: 'Character', description: 'Whimsical & playful themes', price: 1500, image: 'https://images.unsplash.com/photo-1532117892888-f99347574484?q=80&w=350&auto=format&fit=crop' }
  ]
};

export default function CustomizerPage() {
  const router = useRouter();
  const { addItem: addCartItemActual } = useCartStore();
  
  const customStore = useCustomCakeStore();
  const [catalog, setCatalog] = useState<CustomizerCatalog>(FALLBACK_CATALOG);
  const [loading, setLoading] = useState(true);
  const [imageUploadLoading, setImageUploadLoading] = useState(false);

  // Fetch dynamic customizer configurations from backend
  useEffect(() => {
    async function fetchOptions() {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
        const response = await fetch(`${apiUrl}/api/customizer/options`);
        if (response.ok) {
          const resJson = await response.json();
          if (resJson.success && resJson.data) {
            setCatalog(resJson.data);
          }
        }
      } catch (err) {
        console.warn('Customizer API failed. Defaulting to client seed options.', err);
        setCatalog(FALLBACK_CATALOG);
      } finally {
        setLoading(false);
      }
    }
    fetchOptions();
  }, []);

  const totalAmount = customStore.calculateBespokeTotal();

  // Handle image upload simulation
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setImageUploadLoading(true);
    setErrorMsg('');

    const files = Array.from(e.target.files).slice(0, 5); // limit to 5
    const filePromises = files.map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(filePromises).then((results) => {
      customStore.updateSelection({ images: [...customStore.images, ...results].slice(0, 5) });
      setImageUploadLoading(false);
    });
  };

  const handleRemoveImage = (index: number) => {
    const updatedImages = customStore.images.filter((_, i) => i !== index);
    customStore.updateSelection({ images: updatedImages });
  };

  const [errorMsg, setErrorMsg] = useState('');
  const [addedSuccess, setAddedSuccess] = useState(false);

  // Validation rules for progressing through steps
  const handleNextStep = () => {
    setErrorMsg('');
    if (customStore.step === 1) {
      if (!customStore.occasion) {
        setErrorMsg('Please select an occasion.');
        return;
      }
      if (!customStore.shape) {
        setErrorMsg('Please select a cake shape.');
        return;
      }
      customStore.setStep(2);
    } else if (customStore.step === 2) {
      if (!customStore.flavor) {
        setErrorMsg('Please select a base flavor.');
        return;
      }
      if (!customStore.cream) {
        setErrorMsg('Please select a cream filling.');
        return;
      }
      customStore.setStep(3);
    } else if (customStore.step === 3) {
      if (!customStore.theme) {
        setErrorMsg('Please select a design theme.');
        return;
      }
      customStore.setStep(4);
    }
  };

  // Add the custom cake to the cart
  const handleConfirmAndAdd = () => {
    setErrorMsg('');
    if (!customStore.deliveryDate) {
      setErrorMsg('Please select a delivery date.');
      return;
    }

    addCartItemActual({
      productId: 'bespoke_cake',
      name: `Bespoke Custom Cake (${customStore.occasion})`,
      price: totalAmount,
      image: catalog.shapes.find(s => s.id === customStore.shape)?.image || 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=350&auto=format&fit=crop',
      quantity: 1,
      flavor: `${customStore.flavorName} (with ${customStore.creamName})`,
      weight: customStore.weight,
      isEggless: customStore.isEggless,
      message: customStore.message,
      deliveryDate: customStore.deliveryDate,
      deliveryTime: customStore.deliveryTime
    });

    setAddedSuccess(true);
    setTimeout(() => {
      setAddedSuccess(false);
      customStore.resetCustomizer();
      router.push('/cart');
    }, 1500);
  };

  // Dynamic pre-filled WhatsApp consultation message
  const getWhatsAppMessage = () => {
    const text = `Hi Midways! I'd like to consult about ordering a custom cake:
- Occasion: ${customStore.occasion}
- Shape: ${customStore.shapeName}
- Flavor: ${customStore.flavorName}
- Filling: ${customStore.creamName}
- Theme: ${customStore.themeName}
- Weight: ${customStore.weight}kg
- Eggless: ${customStore.isEggless ? 'Yes' : 'No'}
- Lettering: "${customStore.message}"`;
    return `https://wa.me/919493363446?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="w-full bg-[#FAF7F2] pb-24">
      {/* HEADER SECTION (Image 8 Canvas) */}
      <section className="pt-8 pb-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <span className="text-[10px] font-ui font-extrabold uppercase tracking-widest text-[#D4AF37] bg-[#FFF4D6] px-3.5 py-1.5 rounded-full inline-block">
              🎨 STEP {customStore.step} OF 4
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-primary-navy mt-3">
              {customStore.step === 1 && 'Choose Your Canvas'}
              {customStore.step === 2 && 'The Soul of the Cake'}
              {customStore.step === 3 && 'Aesthetic & Inspiration'}
              {customStore.step === 4 && 'Review Your Creation'}
            </h1>
            <p className="text-xs text-text-secondary mt-1 max-w-xl font-sans leading-relaxed mx-auto md:mx-0">
              {customStore.step === 1 && 'Select the base occasion and shape for your customized masterpiece.'}
              {customStore.step === 2 && 'Decide on the perfect pairing of base sponge flavors and luscious cream fillings.'}
              {customStore.step === 3 && 'Select a design theme, write lettering messages, and attach inspiration photos.'}
              {customStore.step === 4 && 'Review your selections and set up final delivery scheduling details.'}
            </p>
          </div>
          
          {/* Progress Indicator Bar */}
          <div className="flex items-center gap-1 bg-white border border-border px-4 py-2.5 rounded-full shadow-sm max-w-xs mx-auto md:mx-0">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all duration-300 ${
                  s === customStore.step 
                    ? 'w-10 bg-primary-navy' 
                    : s < customStore.step 
                    ? 'w-2 bg-[#2D7D46]' 
                    : 'w-2 bg-[#E5E7EB]'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ERROR CONTAINER */}
      {errorMsg && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <div className="bg-red-50 text-accent-red text-xs p-3 rounded-2xl border border-red-100 flex items-center gap-2 max-w-md">
            <Check className="w-4 h-4 text-accent-red rotate-45" />
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* MAIN CONTENT GRID (Left: Forms, Right: Preview Card) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: WIZARD STEPS */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* STEP 1: CHOOSE YOUR CANVAS */}
            {customStore.step === 1 && (
              <div className="space-y-8">
                
                {/* Occasion Selection */}
                <div className="space-y-4">
                  <h3 className="text-sm font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                    What's the occasion?
                  </h3>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {catalog.occasions.map((occ) => {
                      const isSelected = customStore.occasion === occ.name;
                      return (
                        <button
                          key={occ.id}
                          type="button"
                          onClick={() => customStore.updateSelection({ occasion: occ.name })}
                          className={`flex flex-col items-center justify-center p-5 rounded-2xl border bg-white transition-all shadow-sm active:scale-95 ${
                            isSelected 
                              ? 'border-primary-navy ring-2 ring-primary-navy/10 scale-99' 
                              : 'border-border hover:border-text-secondary'
                          }`}
                        >
                          <span className="text-2xl mb-2">
                            {occ.name === 'Birthday' && '🎉'}
                            {occ.name === 'Anniversary' && '💖'}
                            {occ.name === 'Wedding' && '⛪'}
                            {occ.name === 'Other' && '💬'}
                          </span>
                          <span className={`text-xs font-ui font-semibold ${isSelected ? 'text-primary-navy font-bold' : 'text-text-secondary'}`}>
                            {occ.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Select Shape */}
                <div className="space-y-4">
                  <h3 className="text-sm font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                    Select a shape
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {catalog.shapes.map((sh) => {
                      const isSelected = customStore.shape === sh.id;
                      return (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() => customStore.updateSelection({ 
                            shape: sh.id, 
                            shapeName: sh.name, 
                            shapePrice: sh.price 
                          })}
                          className={`group flex flex-col bg-white rounded-2xl overflow-hidden border transition-all text-left shadow-sm active:scale-98 ${
                            isSelected 
                              ? 'border-primary-navy ring-2 ring-primary-navy/10' 
                              : 'border-border hover:border-text-secondary'
                          }`}
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-gray-50 flex-shrink-0">
                            {sh.image && (
                              <Image
                                src={sh.image}
                                alt={sh.name}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 250px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          
                          <div className="p-4 flex items-center justify-between w-full">
                            <div>
                              <h4 className="text-xs font-ui font-bold text-text-primary group-hover:text-primary-navy">
                                {sh.name}
                              </h4>
                              <p className="text-[10px] text-text-secondary font-sans mt-0.5">
                                {sh.description}
                              </p>
                            </div>
                            <div className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                              isSelected 
                                ? 'bg-primary-navy border-primary-navy text-white' 
                                : 'border-border'
                            }`}>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

            {/* STEP 2: THE SOUL OF THE CAKE */}
            {customStore.step === 2 && (
              <div className="space-y-8">
                
                {/* Base Flavor */}
                <div className="space-y-4">
                  <h3 className="text-sm font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                    Base Flavor
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {catalog.flavors.map((fl) => {
                      const isSelected = customStore.flavor === fl.id;
                      return (
                        <button
                          key={fl.id}
                          type="button"
                          onClick={() => customStore.updateSelection({ 
                            flavor: fl.id, 
                            flavorName: fl.name, 
                            flavorPrice: fl.price 
                          })}
                          className={`group flex flex-col bg-white rounded-2xl overflow-hidden border transition-all text-left shadow-sm active:scale-98 ${
                            isSelected 
                              ? 'border-primary-navy ring-2 ring-primary-navy/10' 
                              : 'border-border hover:border-text-secondary'
                          }`}
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-gray-50 flex-shrink-0">
                            {fl.image && (
                              <Image
                                src={fl.image}
                                alt={fl.name}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 250px"
                                className="object-cover"
                              />
                            )}
                          </div>

                          <div className="p-4 flex flex-col justify-between flex-1 w-full space-y-1">
                            <div className="flex items-center justify-between w-full">
                              <h4 className="text-xs font-ui font-bold text-text-primary group-hover:text-primary-navy">
                                {fl.name}
                              </h4>
                              <span className="text-[10px] font-ui font-bold text-primary-navy">
                                {fl.price === 0 ? 'Included' : `+₹${fl.price}`}
                              </span>
                            </div>
                            <p className="text-[10px] text-text-secondary font-sans leading-relaxed">
                              {fl.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cream & Filling */}
                <div className="space-y-4">
                  <h3 className="text-sm font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                    Cream & Filling
                  </h3>
                  
                  <div className="space-y-3">
                    {catalog.creams.map((cr) => {
                      const isSelected = customStore.cream === cr.id;
                      return (
                        <button
                          key={cr.id}
                          type="button"
                          onClick={() => customStore.updateSelection({ 
                            cream: cr.id, 
                            creamName: cr.name, 
                            creamPrice: cr.price 
                          })}
                          className={`w-full flex items-center justify-between p-4 bg-white border rounded-2xl shadow-sm text-left transition-all active:scale-99 ${
                            isSelected 
                              ? 'border-primary-navy ring-2 ring-primary-navy/10' 
                              : 'border-border hover:border-text-secondary'
                          }`}
                        >
                          <div className="flex gap-4 items-center min-w-0 flex-1">
                            <span className="text-2xl flex-shrink-0">
                              {cr.id === 'ganache' && '🍫'}
                              {cr.id === 'buttercream' && '🍨'}
                              {cr.id === 'compote' && '🍓'}
                            </span>
                            <div className="min-w-0">
                              <h4 className="text-xs font-ui font-bold text-text-primary">{cr.name}</h4>
                              <p className="text-[10px] text-text-secondary font-sans mt-0.5 truncate max-w-md">
                                {cr.description}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-ui font-bold text-primary-navy">
                              {cr.price === 0 ? 'Included' : `+₹${cr.price}`}
                            </span>
                            <div className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                              isSelected 
                                ? 'bg-primary-navy border-primary-navy text-white' 
                                : 'border-border'
                            }`}>
                              {isSelected && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

            {/* STEP 3: AESTHETIC & INSPIRATION */}
            {customStore.step === 3 && (
              <div className="space-y-8">
                
                {/* Select a Theme */}
                <div className="space-y-4">
                  <h3 className="text-sm font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                    Select a Theme
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    {catalog.themes.map((th) => {
                      const isSelected = customStore.theme === th.id;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => customStore.updateSelection({ 
                            theme: th.id, 
                            themeName: th.name, 
                            themePrice: th.price 
                          })}
                          className={`group flex flex-col bg-white rounded-2xl overflow-hidden border transition-all text-left shadow-sm active:scale-98 ${
                            isSelected 
                              ? 'border-primary-navy ring-2 ring-primary-navy/10' 
                              : 'border-border hover:border-text-secondary'
                          }`}
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-gray-50 flex-shrink-0">
                            {th.image && (
                              <Image
                                src={th.image}
                                alt={th.name}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 350px"
                                className="object-cover"
                              />
                            )}
                          </div>

                          <div className="p-4 flex items-center justify-between w-full">
                            <div>
                              <h4 className="text-xs font-ui font-bold text-text-primary group-hover:text-primary-navy">
                                {th.name}
                              </h4>
                              <p className="text-[10px] text-text-secondary font-sans mt-0.5">
                                {th.description}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-ui font-bold text-primary-navy">
                                +₹{th.price}
                              </span>
                              <div className={`h-5 w-5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                                isSelected 
                                  ? 'bg-primary-navy border-primary-navy text-white' 
                                  : 'border-border'
                              }`}>
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Reference Images Upload */}
                <div className="space-y-4">
                  <h3 className="text-sm font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                    Reference Images
                  </h3>

                  <div className="bg-white border-2 border-dashed border-border rounded-3xl p-8 text-center flex flex-col items-center justify-center relative cursor-pointer hover:border-primary-navy transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                      onChange={handleImageFileChange}
                      disabled={imageUploadLoading}
                    />
                    <div className="h-12 w-12 bg-[#FFF4D6] rounded-full flex items-center justify-center text-primary-navy mb-4">
                      <Upload className="w-6 h-6 text-[#6E5700]" />
                    </div>
                    <p className="text-xs font-ui font-bold text-primary-navy">Click to upload or drag and drop</p>
                    <p className="text-[10px] text-text-secondary mt-1 font-sans">
                      PNG, JPG or PDF up to 10MB (Max 5 images)
                    </p>
                  </div>

                  {/* Previews */}
                  <AnimatePresence>
                    {customStore.images.length > 0 && (
                      <div className="flex flex-wrap gap-4 pt-2">
                        {customStore.images.map((img, idx) => (
                          <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-border group bg-white shadow-sm flex-shrink-0">
                            <Image
                              src={img}
                              alt={`inspiration preview ${idx}`}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                            <button
                              onClick={() => handleRemoveImage(idx)}
                              className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Design Notes */}
                <div className="space-y-2">
                  <h3 className="text-sm font-ui font-extrabold uppercase tracking-widest text-primary-navy">
                    Design Notes
                  </h3>
                  <textarea
                    rows={4}
                    placeholder="Tell us more about the celebration, specific color codes, or any particular details you'd like us to focus on..."
                    className="w-full rounded-2xl border border-border bg-white p-4 text-xs font-sans outline-none focus:border-primary-navy"
                    value={customStore.notes}
                    maxLength={500}
                    onChange={(e) => customStore.updateSelection({ notes: e.target.value })}
                  />
                  <div className="text-right text-[10px] text-text-secondary font-sans font-medium">
                    {customStore.notes.length} / 500
                  </div>
                </div>

              </div>
            )}

            {/* STEP 4: REVIEW YOUR CREATION */}
            {customStore.step === 4 && (
              <div className="space-y-8">
                
                {/* Configuration boxes details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Base Profile Card */}
                  <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
                    <h4 className="text-xs font-ui font-extrabold uppercase tracking-widest text-primary-navy border-b border-border pb-2 flex items-center gap-2">
                      🎂 Base Profile
                    </h4>
                    
                    <div className="space-y-2 text-xs font-sans">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Occasion:</span>
                        <span className="font-semibold text-text-primary">{customStore.occasion}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Shape:</span>
                        <span className="font-semibold text-text-primary">{customStore.shapeName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Flavor:</span>
                        <span className="font-semibold text-text-primary">{customStore.flavorName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Eggless:</span>
                        <span className="font-semibold text-text-primary">{customStore.isEggless ? 'Yes (🌱)' : 'No'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Aesthetic Card */}
                  <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
                    <h4 className="text-xs font-ui font-extrabold uppercase tracking-widest text-primary-navy border-b border-border pb-2 flex items-center gap-2">
                      🎨 Aesthetic Choice
                    </h4>

                    <div className="space-y-2 text-xs font-sans">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Theme:</span>
                        <span className="font-semibold text-text-primary">{customStore.themeName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">Filling Cream:</span>
                        <span className="font-semibold text-text-primary">{customStore.creamName}</span>
                      </div>
                      {customStore.message && (
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Message:</span>
                          <span className="font-semibold text-text-primary italic">"{customStore.message}"</span>
                        </div>
                      )}
                      {customStore.images.length > 0 && (
                        <div className="flex justify-between">
                          <span className="text-text-secondary">Inspirations:</span>
                          <span className="font-semibold text-text-primary">{customStore.images.length} Photos</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>

                {/* Fulfillment Details Date/Window picker */}
                <div className="bg-white border border-border rounded-3xl p-6 space-y-4 shadow-sm">
                  <h3 className="text-xs font-ui font-extrabold uppercase tracking-widest text-primary-navy border-b border-border pb-3">
                    Fulfillment Details
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Date Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-ui font-bold text-text-secondary uppercase">Delivery Date</label>
                      <div className="relative flex items-center">
                        <Calendar className="absolute left-4 w-4 h-4 text-text-secondary pointer-events-none" />
                        <input
                          type="date"
                          className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-12 pr-4 text-xs font-sans outline-none focus:border-primary-navy focus:bg-white transition-all cursor-pointer"
                          value={customStore.deliveryDate}
                          onChange={(e) => customStore.updateSelection({ deliveryDate: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    {/* Preferred Window Input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-ui font-bold text-text-secondary uppercase">Preferred Window</label>
                      <div className="relative flex items-center">
                        <Clock className="absolute left-4 w-4 h-4 text-text-secondary pointer-events-none" />
                        <select
                          className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-12 pr-4 text-xs font-sans outline-none focus:border-primary-navy focus:bg-white transition-all cursor-pointer appearance-none"
                          value={customStore.deliveryTime}
                          onChange={(e) => customStore.updateSelection({ deliveryTime: e.target.value })}
                        >
                          <option>10:00 AM - 12:00 PM</option>
                          <option>12:00 PM - 3:00 PM</option>
                          <option>3:00 PM - 6:00 PM</option>
                          <option>6:00 PM - 9:00 PM</option>
                          <option>10:00 PM - 12:00 AM (Midnight)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Back button */}
            {customStore.step > 1 && (
              <button
                type="button"
                onClick={() => customStore.setStep(customStore.step - 1)}
                className="flex items-center gap-1.5 text-xs font-ui font-semibold text-text-secondary hover:text-primary-navy transition-colors py-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to Step {customStore.step - 1}
              </button>
            )}

          </div>

          {/* RIGHT COLUMN: STICKY SUMMARY CARD */}
          
            
            {/* Summary card */}
            <div className="lg:col-span-4 sticky top-24 space-y-4">
            <div className="bg-white border border-border rounded-3xl overflow-hidden shadow-md">
              <div className="bg-primary-navy text-white p-6">
                <div className="flex items-center gap-2 text-xs font-ui text-warm-yellow font-extrabold uppercase">
                  <Sparkles className="w-4 h-4 fill-warm-yellow" />
                  <span>Your Order</span>
                </div>
                <h3 className="text-base font-serif font-bold mt-1">Custom Celebration Cake</h3>
              </div>

              <div className="p-6 space-y-4 text-xs font-sans">
                {/* Size & Tier */}
                <div className="flex justify-between items-start border-b border-border/60 pb-3">
                  <div>
                    <p className="text-[10px] text-text-secondary uppercase">Size & Tier</p>
                    <p className="font-semibold text-text-primary mt-0.5">Classic Shape ({customStore.weight}kg)</p>
                    <p className="text-[9px] text-text-secondary mt-0.5">Serves {customStore.weight * 6}-{customStore.weight * 8} guests</p>
                  </div>
                  <span className="font-semibold text-text-primary">₹{(customStore.shapePrice * customStore.weight).toLocaleString('en-IN')}</span>
                </div>

                {/* Flavor Profile */}
                <div className="flex justify-between items-start border-b border-border/60 pb-3">
                  <div>
                    <p className="text-[10px] text-text-secondary uppercase">Flavor Profile</p>
                    <p className="font-semibold text-text-primary mt-0.5">{customStore.flavorName}</p>
                    <p className="text-[9px] text-text-secondary mt-0.5">With {customStore.creamName}</p>
                  </div>
                  <span className="font-semibold text-text-primary">
                    {customStore.flavorPrice + customStore.creamPrice === 0 ? 'Included' : `₹${customStore.flavorPrice + customStore.creamPrice}`}
                  </span>
                </div>

                {/* Theme Selection */}
                <div className="flex justify-between items-start border-b border-border/60 pb-3">
                  <div>
                    <p className="text-[10px] text-text-secondary uppercase">Theme Selection</p>
                    <p className="font-semibold text-text-primary mt-0.5">{customStore.themeName}</p>
                  </div>
                  <span className="font-semibold text-text-primary">₹{customStore.themePrice}</span>
                </div>

                {/* Estimated Total */}
                <div className="pt-2 flex justify-between items-baseline">
                  <div>
                    <p className="text-[10px] text-text-secondary uppercase font-bold">Estimated Total</p>
                    <p className="text-[9px] text-text-secondary mt-0.5 italic">Final price depends on design complexity.</p>
                  </div>
                  <span className="text-xl font-ui font-black text-primary-navy">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                {/* CTA Action button */}
                <div className="pt-4">
                  {customStore.step < 4 ? (
                    <button
                      onClick={handleNextStep}
                      className="w-full bg-accent-red hover:bg-[#D32F2F] text-white text-xs font-ui font-bold py-3.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2 active:scale-98"
                    >
                      <span>Continue Selection</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleConfirmAndAdd}
                      disabled={addedSuccess}
                      className={`w-full text-white text-xs font-ui font-bold py-3.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2 active:scale-98 ${
                        addedSuccess ? 'bg-[#22C55E]' : 'bg-accent-red hover:bg-[#D32F2F]'
                      }`}
                    >
                      {addedSuccess ? (
                        <>
                          <Check className="w-4 h-4" />
                          Added to Bag
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" />
                          Confirm & Add to Bag
                        </>
                      )}
                    </button>
                  )}
                  </div>
                  {/* WhatsApp Lead Button */}
            <a
              href={getWhatsAppMessage()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-white border border-border hover:bg-gray-50 text-text-primary text-xs font-ui font-bold py-3.5 rounded-3xl shadow-sm transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <svg 
                className="w-4 h-4 text-[#25D366] fill-[#25D366]" 
                viewBox="0 0 24 24" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              <span>Need help? Chat with us on WhatsApp</span>
            </a>
          </div>
                <div className="flex items-center justify-center gap-1.0 text-[12px] text-text-secondary font-sans border-t border-border pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>MIDWAYS QUALITY GUARANTEE</span>
                </div>
              </div>
            </div>

            

        </div>
      </section>

      {/* MOBILE COLLAPSIBLE BOTTOM SUMMARY TRAY (Sticky at bottom on small screens) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-border py-3 px-4 shadow-2xl flex items-center justify-between pb-safe-bottom">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase text-text-secondary font-sans">Est. Total</span>
          <span className="text-base font-ui font-black text-primary-navy">
            ₹{totalAmount.toLocaleString('en-IN')}
          </span>
        </div>
        
        {customStore.step < 4 ? (
          <button
            onClick={handleNextStep}
            className="bg-accent-red text-white text-xs font-ui font-bold px-6 py-2.5 rounded-full flex items-center gap-1 active:scale-95 transition-all"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            onClick={handleConfirmAndAdd}
            disabled={addedSuccess}
            className={`text-white text-xs font-ui font-bold px-6 py-2.5 rounded-full flex items-center gap-1 active:scale-95 transition-all ${
              addedSuccess ? 'bg-[#22C55E]' : 'bg-accent-red'
            }`}
          >
            {addedSuccess ? (
              <Check className="w-4 h-4" />
            ) : (
              <span>Add to Bag</span>
            )}
          </button>
        )}
      </div>

    </div>
  );
}
