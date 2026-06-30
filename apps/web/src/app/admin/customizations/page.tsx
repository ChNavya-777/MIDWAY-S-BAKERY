'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

interface Customization {
  id: string;
  orderId: string;
  customerName: string;
  flavorProfile: string;
  theme: string;
  isRushOrder: boolean;
  adminStatus: string;
  deliveryDate: string;
  notes?: string;
  createdAt: string;
  adminNotes?: string;
}

export default function AdminCustomizations() {
  const { token } = useAuthStore();
  const [requests, setRequests] = useState<Customization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actioningId, setActioningId] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const fetchCustomizations = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiUrl}/api/admin/customizations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setRequests(data.requests || []);
      } else {
        setError(data.message || 'Failed to fetch customization requests');
      }
    } catch (err) {
      setError('Connection to backend failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomizations();
  }, [token]);

  const handleAction = async (id: string, action: 'Approved' | 'Rejected') => {
    const reason = prompt(`Enter notes/reason for ${action.toLowerCase()} this customization request (optional):`);
    if (reason === null) return; // Cancelled prompt

    if (!token) return;
    setActioningId(id);

    try {
      const res = await fetch(`${apiUrl}/api/admin/customizations/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: action,
          adminNotes: reason
        })
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        setRequests(prev => prev.map(r => 
          r.id === id ? { ...r, adminStatus: action, adminNotes: reason } : r
        ));
      } else {
        alert(data.message || 'Failed to update request');
      }
    } catch (err) {
      alert('Connection to server failed');
    } finally {
      setActioningId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-black text-primary-navy">Bespoke Orders</h1>
        <p className="text-text-secondary text-sm">Review custom cake requests, allocate decorators, and approve rush orders.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
          {error}
        </div>
      )}

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#170f7a] animate-spin" />
          <p className="text-sm text-text-secondary font-ui">Loading custom cake requests...</p>
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-16 text-center">
          <h3 className="font-bold text-gray-900 mb-1">No custom requests found</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">There are currently no custom cake requests in the system.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {requests.map(req => (
            <div key={req.id} className={`bg-white rounded-2xl border ${req.isRushOrder && req.adminStatus === 'Pending Approval' ? 'border-red-300 shadow-sm' : 'border-black/5'} overflow-hidden`}>
              
              {/* Header: Rush Order Alert */}
              {req.isRushOrder && req.adminStatus === 'Pending Approval' && (
                <div className="bg-red-50 p-3.5 border-b border-red-100 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <div>
                    <h3 className="font-bold text-red-800 text-sm font-ui uppercase tracking-wide">RUSH ORDER ALERT</h3>
                    <p className="text-xs text-red-600 font-ui leading-normal">Customer requested delivery with less than 36 hours notice. Review kitchen capacity before approving.</p>
                  </div>
                </div>
              )}

              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <h2 className="text-lg font-bold text-primary-navy font-serif">Order {req.orderId || req.id}</h2>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        req.adminStatus === 'Approved' ? 'bg-green-50 text-green-700 border border-green-200' :
                        req.adminStatus === 'Rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
                        'bg-yellow-50 text-yellow-700 border border-yellow-200'
                      }`}>
                        {req.adminStatus}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 font-ui">Requested by {req.customerName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 font-ui">Requested Delivery</p>
                    <p className={`font-bold text-sm ${req.isRushOrder ? 'text-red-600' : 'text-primary-navy'}`}>
                      {new Date(req.deliveryDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-[#FAF7F2] p-4 rounded-xl border border-black/5">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-ui">Flavor Profile</p>
                    <p className="font-bold text-gray-800 text-sm font-ui">{req.flavorProfile}</p>
                  </div>
                  <div className="bg-[#FAF7F2] p-4 rounded-xl border border-black/5">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-ui">Theme</p>
                    <p className="font-bold text-gray-800 text-sm font-ui">{req.theme}</p>
                  </div>
                </div>

                {req.notes && (
                  <div className="mb-6">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 font-ui">Customer Notes</p>
                    <p className="text-gray-700 italic bg-[#FAF7F2] p-4 rounded-xl border border-black/5 text-sm font-ui">"{req.notes}"</p>
                  </div>
                )}

                {req.adminNotes && (
                  <div className="mb-6 border-l-4 border-[#170f7a] pl-4">
                    <p className="text-[10px] font-bold text-[#170f7a] uppercase tracking-wider mb-1 font-ui">Administrator Notes</p>
                    <p className="text-sm text-gray-600 font-ui">{req.adminNotes}</p>
                  </div>
                )}

                {req.adminStatus === 'Pending Approval' && (
                  <div className="flex gap-3 pt-4 border-t border-black/[0.03]">
                    <button 
                      onClick={() => handleAction(req.id, 'Approved')}
                      disabled={actioningId === req.id}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-ui font-semibold py-3 rounded-[24px] shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Approve Request
                    </button>
                    <button 
                      onClick={() => handleAction(req.id, 'Rejected')}
                      disabled={actioningId === req.id}
                      className="flex-1 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-ui font-semibold py-3 rounded-[24px] transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject (Cannot Fulfill)
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

