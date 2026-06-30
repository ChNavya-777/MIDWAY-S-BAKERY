'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { 
  TrendingUp, 
  Package, 
  Clock, 
  AlertTriangle,
  ArrowRight,
  Loader2,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import { useRealtime } from '@/hooks/useRealtime';

export default function AdminDashboard() {
  const { user, token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    revenue: 0,
    ordersToday: 0,
    pendingCustom: 0,
    rushAlerts: 0
  });

  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [rushOrders, setRushOrders] = useState<any[]>([]);

  const fetchData = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    
    try {
      // 1. Fetch Orders
      const ordersRes = await fetch(`${apiUrl}/api/admin/orders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const ordersData = await ordersRes.json();
      
      // 2. Fetch Customizations
      const customRes = await fetch(`${apiUrl}/api/admin/customizations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const customData = await customRes.json();

      if (ordersData.success && customData.success) {
        const allOrders = ordersData.orders || [];
        const allCustom = customData.requests || [];

        // Compute Stats
        // Revenue (sum of all paid/delivered order totals)
        const totalRevenue = allOrders
          .filter((o: any) => o.payment_status === 'Paid' || o.status === 'Delivered')
          .reduce((sum: number, o: any) => sum + Number(o.total_amount || 0), 0);

        // Live Orders (not delivered or cancelled)
        const liveOrdersCount = allOrders.filter(
          (o: any) => o.status !== 'Delivered' && o.status !== 'Cancelled'
        ).length;

        // Pending Customizations
        const pendingCustomCount = allCustom.filter(
          (c: any) => c.adminStatus === 'Pending Approval'
        ).length;

        // Rush alerts (pending + isRushOrder)
        const rushAlertsCount = allCustom.filter(
          (c: any) => c.adminStatus === 'Pending Approval' && c.isRushOrder
        ).length;

        setStats({
          revenue: totalRevenue,
          ordersToday: liveOrdersCount,
          pendingCustom: pendingCustomCount,
          rushAlerts: rushAlertsCount
        });

        setRecentOrders(allOrders.slice(0, 5));
        setRushOrders(allCustom.filter((c: any) => c.adminStatus === 'Pending Approval' && c.isRushOrder));
      } else {
        setError('Failed to fetch data from management endpoints');
      }
    } catch (err) {
      setError('Connection to backend API failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  useRealtime(['orders_changed', 'catalog_changed'], () => {
    fetchData();
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#170f7a] animate-spin" />
        <p className="text-sm text-text-secondary font-ui">Loading admin statistics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-serif font-black text-primary-navy">Overview</h1>
          <p className="text-text-secondary text-sm">Welcome back, {user?.name}</p>
        </div>
        <button 
          onClick={fetchData} 
          className="flex items-center gap-1.5 px-3.5 py-2 border border-black/5 hover:bg-white bg-gray-50 text-gray-700 text-xs font-bold rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reload Data
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-ui font-bold text-text-secondary uppercase tracking-wider mb-1">Total Sales</p>
              <h3 className="text-2xl font-black text-[#170f7a]">₹{stats.revenue.toLocaleString('en-IN')}</h3>
            </div>
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-ui font-bold text-text-secondary uppercase tracking-wider mb-1">Active Live Orders</p>
              <h3 className="text-2xl font-black text-[#170f7a]">{stats.ordersToday}</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Package className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-ui font-bold text-text-secondary uppercase tracking-wider mb-1">Custom Requests</p>
              <h3 className="text-2xl font-black text-[#170f7a]">{stats.pendingCustom}</h3>
            </div>
            <div className="p-2 bg-yellow-50 text-yellow-600 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </div>

        <div className={`bg-white p-6 rounded-2xl border border-black/5 shadow-sm ${stats.rushAlerts > 0 ? 'border-l-4 border-l-red-500' : ''}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className={`text-xs font-ui font-bold uppercase tracking-wider mb-1 ${stats.rushAlerts > 0 ? 'text-red-500' : 'text-text-secondary'}`}>Rush Orders</p>
              <h3 className={`text-2xl font-black ${stats.rushAlerts > 0 ? 'text-red-600' : 'text-[#170f7a]'}`}>{stats.rushAlerts}</h3>
            </div>
            <div className={`p-2 rounded-lg ${stats.rushAlerts > 0 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-gray-50 text-gray-400'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Rush Orders Alert Panel */}
        <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden flex flex-col">
          <div className="bg-red-50/50 p-4 border-b border-black/5 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="font-bold text-red-800 font-serif">Action Required: Rush Orders</h3>
          </div>
          <div className="p-4 flex-1 space-y-3">
            {rushOrders.length === 0 ? (
              <div className="text-center py-8 text-sm text-text-secondary">
                No pending rush orders. Good job!
              </div>
            ) : (
              rushOrders.map((req: any) => (
                <div key={req.id} className="flex items-center justify-between p-4 bg-red-50/30 rounded-xl border border-red-100 animate-fade-in">
                  <div>
                    <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full mb-1.5 inline-block">
                      &lt; 36 Hours Notice
                    </span>
                    <p className="font-bold text-gray-900 text-sm">Order {req.orderId || req.id}</p>
                    <p className="text-xs text-gray-600">{req.customerName} • {req.flavorProfile}</p>
                  </div>
                  <Link href="/admin/customizations" className="flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-800 transition-colors">
                    Review <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-black/5 flex justify-between items-center">
            <h3 className="font-bold text-primary-navy font-serif">Recent Live Orders</h3>
            <Link href="/admin/orders" className="text-xs text-[#170f7a] hover:underline font-bold">View All</Link>
          </div>
          <div className="divide-y divide-black/[0.03] flex-1">
            {recentOrders.length === 0 ? (
              <div className="text-center py-8 text-sm text-text-secondary">
                No orders placed yet.
              </div>
            ) : (
              recentOrders.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between p-4 hover:bg-gray-50/50 transition-colors">
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{order.order_number || `#${order.id}`}</p>
                    <p className="text-xs text-gray-500">₹{Number(order.total_amount).toLocaleString('en-IN')} • {new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    order.status === 'Cancelled' ? 'bg-red-50 text-red-700' :
                    order.status === 'Delivered' ? 'bg-green-50 text-green-700' :
                    'bg-blue-50 text-blue-700'
                  }`}>
                    {order.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

