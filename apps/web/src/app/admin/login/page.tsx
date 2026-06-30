'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/useAuthStore';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, Mail, Loader2, ArrowLeft, KeyRound, ShieldCheck, RefreshCw } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Tab and OTP states
  const [activeTab, setActiveTab] = useState<'password' | 'otp'>('password');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const adminLogin = useAuthStore((state) => state.adminLogin);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${apiUrl}/api/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        adminLogin(data.user, data.token);
        router.push('/admin/dashboard');
      } else {
        setError(data.message || 'Invalid admin credentials');
      }
    } catch (err) {
      setError('Connection to auth server failed. Please check if backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address first.');
      return;
    }
    setOtpLoading(true);
    setError('');

    try {
      const response = await fetch(`${apiUrl}/api/auth/admin/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setOtpSent(true);
      } else {
        setError(data.message || 'Access denied: Email is not registered as an administrator.');
      }
    } catch (err) {
      setError('Failed to reach authorization server. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      setError('Please enter the 6-digit security code.');
      return;
    }
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${apiUrl}/api/auth/admin/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        adminLogin(data.user, data.token);
        router.push('/admin/dashboard');
      } else {
        setError(data.message || 'Invalid or expired code. Please request a new one.');
      }
    } catch (err) {
      setError('Connection to verification server failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetOtpFlow = () => {
    setOtpSent(false);
    setOtp('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Decorative background blurs using brand colors */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#170f7a]/5 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#fdcc15]/10 rounded-full mix-blend-multiply filter blur-[100px] opacity-70 pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-black/50 hover:text-[#170f7a] transition-colors mb-6 font-ui text-sm hover:-translate-x-1 duration-200">
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </Link>

        <div className="bg-white border border-[#e5e2dd] p-8 sm:p-10 rounded-2xl shadow-[0_8px_30px_rgba(23,15,122,0.06)] transition-all duration-300">
          <div className="flex flex-col items-center mb-6">
            <Link href="/" className="mb-2 hover:opacity-90 transition-opacity">
              <Image 
                src="/logo.png" 
                alt="Midways Bakery Logo" 
                width={160} 
                height={50} 
                priority
                className="h-10 w-auto object-contain"
                unoptimized
              />
            </Link>
            <h1 className="font-serif text-2xl text-[#170f7a] font-bold tracking-tight">Admin Access</h1>
            <p className="text-black/40 font-ui text-[11px] mt-1 text-center tracking-widest uppercase font-medium">
              Secure Management Engine
            </p>
          </div>

          {/* Tab selection */}
          <div className="flex bg-[#f0ede9] p-1 rounded-xl mb-6 border border-[#e5e2dd] shadow-inner">
            <button
              type="button"
              disabled={isLoading || otpLoading}
              onClick={() => {
                setActiveTab('password');
                setError('');
                resetOtpFlow();
              }}
              className={`flex-1 py-2 text-xs font-bold font-ui uppercase tracking-wider rounded-lg transition-all duration-200 disabled:opacity-50 ${
                activeTab === 'password'
                  ? 'bg-white text-[#170f7a] shadow-sm font-bold border border-black/[0.03]'
                  : 'text-black/50 hover:text-black/80'
              }`}
            >
              Password
            </button>
            <button
              type="button"
              disabled={isLoading || otpLoading}
              onClick={() => {
                setActiveTab('otp');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-bold font-ui uppercase tracking-wider rounded-lg transition-all duration-200 disabled:opacity-50 ${
                activeTab === 'otp'
                  ? 'bg-white text-[#170f7a] shadow-sm font-bold border border-black/[0.03]'
                  : 'text-black/50 hover:text-black/80'
              }`}
            >
              OTP Code
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3.5 rounded-xl mb-6 flex items-center justify-center text-center">
              {error}
            </div>
          )}

          {/* Forms */}
          {activeTab === 'password' ? (
            <form onSubmit={handlePasswordLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-black/50 uppercase tracking-widest font-ui">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-black/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 pl-10 pr-4 text-black placeholder:text-black/20 focus:outline-none focus:border-[#170f7a] focus:ring-1 focus:ring-[#170f7a] transition-all font-ui text-sm"
                    placeholder="admin@midways.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-black/50 uppercase tracking-widest font-ui">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-black/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 pl-10 pr-4 text-black placeholder:text-black/20 focus:outline-none focus:border-[#170f7a] focus:ring-1 focus:ring-[#170f7a] transition-all font-ui text-sm"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#170f7a] hover:bg-[#2f2d8f] text-white font-ui font-semibold py-3.5 rounded-[24px] shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-6 text-sm"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  'Secure Login'
                )}
              </button>
            </form>
          ) : (
            /* OTP Form Flows */
            !otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-black/50 uppercase tracking-widest font-ui">Admin Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-black/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 pl-10 pr-4 text-black placeholder:text-black/20 focus:outline-none focus:border-[#170f7a] focus:ring-1 focus:ring-[#170f7a] transition-all font-ui text-sm"
                      placeholder="admin@midways.com"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-black/40 font-ui leading-normal mt-1">
                    We will send a one-time verification code to this administrator address if it is authorized.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={otpLoading}
                  className="w-full bg-[#170f7a] hover:bg-[#2f2d8f] text-white font-ui font-semibold py-3.5 rounded-[24px] shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-6 text-sm"
                >
                  {otpLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    'Send One-Time Code'
                  )}
                </button>
              </form>
            ) : (
              /* OTP verification input */
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold text-black/50 uppercase tracking-widest font-ui">Verification Code</label>
                    <button
                      type="button"
                      onClick={resetOtpFlow}
                      className="text-[11px] text-[#170f7a] hover:underline flex items-center gap-1 font-semibold"
                    >
                      Change Email
                    </button>
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-black/30 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      pattern="\d{6}"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 pl-10 pr-4 text-black placeholder:text-black/25 tracking-[0.3em] font-mono text-center text-lg focus:outline-none focus:border-[#170f7a] focus:ring-1 focus:ring-[#170f7a] transition-all"
                      placeholder="000000"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-black/50 font-ui text-center mt-2">
                    Code sent to <strong className="text-black">{email}</strong>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#170f7a] hover:bg-[#2f2d8f] text-white font-ui font-semibold py-3.5 rounded-[24px] shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-6 text-sm"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Verify & Access
                    </>
                  )}
                </button>

                <div className="flex justify-center mt-4">
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={otpLoading}
                    className="text-xs text-black/50 hover:text-black flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 ${otpLoading ? 'animate-spin' : ''}`} />
                    Resend Code
                  </button>
                </div>
              </form>
            )
          )}

          <div className="mt-8 text-center border-t border-black/5 pt-6">
            <p className="text-[10px] text-black/40 font-ui leading-relaxed">
              Restricted access. Authorized personnel only. <br/>
              © 2026 Midways Bakery Systems.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


