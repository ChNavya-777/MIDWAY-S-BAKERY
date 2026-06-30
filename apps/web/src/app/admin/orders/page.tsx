'use client';

import React, { useEffect, useState } from 'react';
import { RefreshCw, Search, Loader2, Filter } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRealtime } from '@/hooks/useRealtime';

interface Order {
  id: string;
  order_number: string;
  user_id: string;
  total_amount: number;
  status: string;
  payment_status: string;
  created_at: string;
  users?: {
    name: string;
    email: string;
  };
}

export default function AdminOrders() {
  const { token } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isRefunding, setIsRefunding] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const fetchOrders = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${apiUrl}/api/admin/orders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders || []);
      } else {
        setError(data.message || 'Failed to fetch orders');
      }
    } catch (err) {
      setError('Connection to backend failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  useRealtime(['orders_changed'], () => {
    fetchOrders();
  });

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    if (!token) return;
    setUpdatingStatusId(orderId);
    try {
      const res = await fetch(`${apiUrl}/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus,
          message: `Order status updated by administrator to ${newStatus}`
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      } else {
        alert(data.message || 'Failed to update order status');
      }
    } catch (err) {
      alert('Connection to server failed');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleRefund = async (orderId: string) => {
    if (!confirm(`Are you sure you want to refund and cancel order #${orderId}? This action cannot be undone and will trigger a Razorpay refund query.`)) {
      return;
    }
    if (!token) return;

    setIsRefunding(orderId);
    try {
      const res = await fetch(`${apiUrl}/api/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(prev => prev.map(o => 
          o.id === orderId 
            ? { ...o, status: 'Cancelled', payment_status: 'Refunded' }
            : o
        ));
        alert('Refund request processed successfully! Order status set to Cancelled.');
      } else {
        alert(data.message || 'Failed to process refund');
      }
    } catch (err) {
      alert('Connection to refund gateway failed');
    } finally {
      setIsRefunding(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const orderNum = order.order_number || order.id;
    const customerName = order.users?.name || '';
    const customerEmail = order.users?.email || '';
    const matchesSearch = orderNum.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-serif font-black text-primary-navy">Orders Management</h1>
          <p className="text-text-secondary text-sm">Manage order lifecycle, track baker updates, and process refunds.</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#170f7a] focus:ring-1 focus:ring-[#170f7a] bg-white font-ui w-full sm:w-64"
            />
          </div>
          
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 focus:outline-none focus:border-[#170f7a] font-ui"
          >
            <option value="all">All Statuses</option>
            <option value="Order Placed">Order Placed</option>
            <option value="Baking">Baking</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button 
            onClick={fetchOrders} 
            className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 hover:bg-gray-50 bg-white text-gray-700 text-xs font-bold rounded-xl shadow-sm transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
          {error}
        </div>
      )}

      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-[#170f7a] animate-spin" />
          <p className="text-sm text-text-secondary font-ui">Loading incoming orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-16 text-center">
          <h3 className="font-bold text-gray-900 mb-1">No orders found</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">Try adjusting your search query or filters.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 font-bold font-ui">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Date Placed</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.03] font-ui text-sm">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 font-bold text-primary-navy">{order.order_number || `#${order.id}`}</td>
                    <td className="p-4">
                      <div className="font-medium text-gray-900">{order.users?.name || 'Heritage Guest'}</div>
                      <div className="text-xs text-gray-400">{order.users?.email || 'N/A'}</div>
                    </td>
                    <td className="p-4 text-gray-900 font-semibold">₹{Number(order.total_amount).toLocaleString('en-IN')}</td>
                    <td className="p-4">
                      {updatingStatusId === order.id ? (
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Loader2 className="w-3 h-3 animate-spin" /> Updating...
                        </div>
                      ) : order.status === 'Cancelled' || order.status === 'Delivered' ? (
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          order.status === 'Cancelled' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                        }`}>
                          {order.status}
                        </span>
                      ) : (
                        <select 
                          value={order.status} 
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="px-2.5 py-1 border border-gray-200 rounded-lg text-xs bg-white text-gray-700 focus:outline-none focus:border-[#170f7a] font-bold"
                        >
                          <option value="Order Placed">Order Placed</option>
                          <option value="Baking">Baking</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        order.payment_status === 'Refunded' ? 'bg-gray-100 text-gray-600' :
                        order.payment_status === 'Paid' ? 'bg-green-50 text-green-700 border border-green-200' :
                        'bg-yellow-50 text-yellow-700 border border-yellow-200'
                      }`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="p-4 text-right space-x-2">
                      {order.payment_status === 'Paid' && order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                        <button 
                          onClick={() => handleRefund(order.id)}
                          disabled={isRefunding === order.id}
                          className="text-red-600 hover:text-red-800 font-bold text-xs bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1 inline-flex"
                        >
                          {isRefunding === order.id ? (
                            <><RefreshCw className="w-3 h-3 animate-spin" /> Refunding...</>
                          ) : 'Refund & Cancel'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

