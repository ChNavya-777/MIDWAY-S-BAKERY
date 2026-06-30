'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../stores/useAuthStore';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  ArrowRight, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function RegisterPage() {
  const router = useRouter();
  const { register, error: authError, clearError } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Clear errors on mount
  useEffect(() => {
    clearError();
  }, [clearError]);

  // Sync auth errors
  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phoneNumber || !password) {
      setError('Please fill out all fields.');
      return;
    }
    if (phoneNumber.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    setError('');
    setLoading(true);

    const ok = await register(name, email, password, phoneNumber);
    setLoading(false);

    if (ok) {
      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 1200);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex bg-[#FAF7F2]">
      {/* BACKGROUND IMAGE FOR MOBILE ONLY */}
      <div className="absolute inset-0 z-0 lg:hidden block">
        <Image
          src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop"
          alt="Bakery Showcase Background"
          fill
          priority
          className="object-cover opacity-10"
        />
        <div className="absolute inset-0 bg-[#FAF7F2]/80" />
      </div>

      {/* LEFT PANEL FOR DESKTOP ONLY */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 bg-dark-surface overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1200&auto=format&fit=crop"
          alt="Bakery Showcase"
          fill
          priority
          className="object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-transparent to-transparent opacity-80" />
        
        <div className="absolute top-8 left-8 bg-warm-yellow text-dark-surface text-[10px] font-ui font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-md">
          Established 2008
        </div>

        <div className="absolute bottom-16 left-12 right-12 text-white space-y-4">
          <h2 className="text-4xl font-serif font-black leading-tight">
            Indulge in our Family.
          </h2>
          <p className="text-sm text-white/70 max-w-md font-sans leading-relaxed">
            Create an account to track your gourmet orders, unlock recipes, and order bespoke cakes in seconds.
          </p>
        </div>
      </div>

      {/* RIGHT PANEL (AUTH CARD) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-border p-6 sm:p-10 relative overflow-hidden">
          
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Link href="/">
              <Image
                src="/logo.png"
                alt="Midways Bakery Logo"
                width={150}
                height={45}
                priority
                className="h-10 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Heading */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-serif font-bold text-primary-navy">Create Account</h1>
            <p className="text-xs text-text-secondary mt-1 font-sans">
              Join the Midways Family today
            </p>
          </div>

          {/* Messages */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 flex items-center gap-2 p-3 bg-red-50 text-accent-red text-xs rounded-xl border border-red-100 font-sans"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 flex items-center gap-2 p-3 bg-[#E8F5E9] text-[#2D7D46] text-xs rounded-xl border border-[#C8E6C9] font-sans"
              >
                <Check className="w-4 h-4 flex-shrink-0" />
                <span>Registration successful! Redirecting to login...</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-4">
            
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-ui font-semibold text-text-secondary">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-4 w-4 h-4 text-text-secondary" />
                <input
                  type="text"
                  placeholder="Sahil Rao"
                  className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-12 pr-4 text-sm font-sans outline-none focus:border-primary-navy focus:bg-white transition-all"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-ui font-semibold text-text-secondary">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 w-4 h-4 text-text-secondary" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-12 pr-4 text-sm font-sans outline-none focus:border-primary-navy focus:bg-white transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-ui font-semibold text-text-secondary">
                Phone Number
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-xs font-ui font-bold text-text-primary border-r border-border pr-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-text-secondary" />
                  <span>+91</span>
                </div>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="00000 00000"
                  className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-20 pr-4 text-sm font-sans outline-none focus:border-primary-navy focus:bg-white transition-all"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-ui font-semibold text-text-secondary">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-4 w-4 h-4 text-text-secondary" />
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-border bg-[#FAF7F2] py-3 pl-12 pr-4 text-sm font-sans outline-none focus:border-primary-navy focus:bg-white transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent-red hover:bg-[#D32F2F] text-white text-sm font-ui font-bold py-3.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Social Divider */}
          <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-border"></div>
            <span className="flex-shrink mx-4 text-[10px] font-ui font-bold text-text-secondary uppercase tracking-widest">
              Or Continue With
            </span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          {/* Google Login */}
          <button
            type="button"
            className="w-full border border-border bg-white hover:bg-gray-50 text-text-primary text-sm font-ui font-semibold py-3.5 rounded-full transition-all flex items-center justify-center gap-3 active:scale-[0.99]"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>Sign Up with Google</span>
          </button>

          {/* Login Link */}
          <p className="text-xs text-center text-text-secondary mt-8 font-sans">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary-navy hover:underline">
              Sign In
            </Link>
          </p>

          {/* Faded Offer Badge */}
          <div className="absolute -bottom-1 -right-1 flex items-center gap-2 bg-[#FFF4D6] text-[#6E5700] p-3 rounded-tl-2xl border-t border-l border-[#FFE089] shadow-sm">
            <div className="h-6 w-6 rounded-full bg-warm-yellow flex items-center justify-center text-[10px] animate-bounce">
              🍪
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wide">New Offer!</p>
              <p className="text-[8px] text-[#8C761D] font-medium">Free cookie with first app login.</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
