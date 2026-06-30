'use client';

import React, { useEffect, useState } from 'react';
import { Settings, Loader2, Save, RefreshCw, Clock, Percent, Truck, HelpCircle } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

interface BusinessSettings {
  openingTime: string;
  closingTime: string;
  gstRate: number;
  deliveryFee: number;
  contactEmail: string;
  contactPhone: string;
}

const DEFAULT_SETTINGS: BusinessSettings = {
  openingTime: '09:00 AM',
  closingTime: '10:00 PM',
  gstRate: 18,
  deliveryFee: 50,
  contactEmail: 'contact@midways.com',
  contactPhone: '+91 9876543210'
};

export default function AdminSettings() {
  const { token } = useAuthStore();
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const loadSettings = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${apiUrl}/api/admin/cms/settings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data && Object.keys(data.data).length > 0) {
        setSettings({
          openingTime: data.data.openingTime || DEFAULT_SETTINGS.openingTime,
          closingTime: data.data.closingTime || DEFAULT_SETTINGS.closingTime,
          gstRate: Number(data.data.gstRate ?? DEFAULT_SETTINGS.gstRate),
          deliveryFee: Number(data.data.deliveryFee ?? DEFAULT_SETTINGS.deliveryFee),
          contactEmail: data.data.contactEmail || DEFAULT_SETTINGS.contactEmail,
          contactPhone: data.data.contactPhone || DEFAULT_SETTINGS.contactPhone
        });
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (err) {
      setError('Failed to reach backend server. Loaded local defaults.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [token]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const res = await fetch(`${apiUrl}/api/admin/cms/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settings)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('Business settings updated successfully!');
      } else {
        setError(data.message || 'Failed to update business settings');
      }
    } catch (err) {
      setError('Connection to backend server failed');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof BusinessSettings, val: any) => {
    setSettings(prev => ({ ...prev, [field]: val }));
  };

  if (loading) {
    return (
      <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#170f7a] animate-spin" />
        <p className="text-sm text-text-secondary font-ui">Loading business configurations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-black text-primary-navy">Business Settings</h1>
          <p className="text-text-secondary text-sm">Configure operating parameters, billing rates, and customer points of contact.</p>
        </div>
        <button 
          onClick={loadSettings} 
          className="flex items-center gap-1.5 px-3.5 py-2 border border-black/5 hover:bg-white bg-gray-50 text-gray-700 text-xs font-bold rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Revert
        </button>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-4 rounded-xl">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-[#e5e2dd] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
        
        {/* Operating Hours */}
        <div className="space-y-4">
          <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
            <Clock className="w-5 h-5 text-[#fdcc15]" /> Operating Hours
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Opening Time</label>
              <input 
                type="text" 
                value={settings.openingTime}
                onChange={(e) => handleChange('openingTime', e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                placeholder="09:00 AM"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Closing Time</label>
              <input 
                type="text" 
                value={settings.closingTime}
                onChange={(e) => handleChange('closingTime', e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                placeholder="10:00 PM"
                required
              />
            </div>
          </div>
        </div>

        {/* Taxes and Billing */}
        <div className="space-y-4 pt-4">
          <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
            <Percent className="w-5 h-5 text-[#fdcc15]" /> Tax & Pricing Rates
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">GST Taxation Rate (%)</label>
              <input 
                type="number" 
                value={settings.gstRate}
                onChange={(e) => handleChange('gstRate', Number(e.target.value))}
                className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                placeholder="18"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Flat Delivery Fee (INR)</label>
              <input 
                type="number" 
                value={settings.deliveryFee}
                onChange={(e) => handleChange('deliveryFee', Number(e.target.value))}
                className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                placeholder="50"
                required
              />
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-4 pt-4">
          <h3 className="font-serif font-bold text-[#170f7a] text-lg flex items-center gap-2 border-b border-black/[0.03] pb-2">
            <Truck className="w-5 h-5 text-[#fdcc15]" /> Customer Contact Details
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Support Email</label>
              <input 
                type="email" 
                value={settings.contactEmail}
                onChange={(e) => handleChange('contactEmail', e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                placeholder="contact@midways.com"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-black/50 uppercase tracking-widest font-ui">Support Phone</label>
              <input 
                type="text" 
                value={settings.contactPhone}
                onChange={(e) => handleChange('contactPhone', e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#e5e2dd] rounded-2xl py-3 px-4 text-black text-sm focus:outline-none focus:border-[#170f7a]"
                placeholder="+91 9876543210"
                required
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-6 border-t border-black/[0.03] flex justify-end">
          <button 
            type="submit"
            disabled={saving}
            className="px-8 py-3 bg-primary-navy bg-[#170f7a] hover:bg-[#2f2d8f] text-white rounded-[24px] font-ui font-semibold shadow-md hover:shadow-lg transition-all active:scale-[0.98] flex items-center gap-2 text-sm disabled:opacity-50"
          >
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving settings...</> : <><Save className="w-4 h-4" /> Save Settings</>}
          </button>
        </div>
      </form>
    </div>
  );
}
