'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  PackageSearch, 
  Tags, 
  Wand2, 
  LayoutTemplate, 
  Settings, 
  Users, 
  LogOut,
  ShoppingBag,
  Loader2
} from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAdmin, logout, checkSession } = useAuthStore();
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => {
    const initSession = async () => {
      await checkSession();
      setMounted(true);
    };
    initSession();
  }, [checkSession]);

  useEffect(() => {
    if (!mounted) return;
    // Basic frontend protection - in real app, also verify JWT on SSR or API calls
    if (!user || !isAdmin) {
      if (pathname !== '/admin/login') {
        router.push('/admin/login');
      }
    }
  }, [user, isAdmin, pathname, router, mounted]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!mounted || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary-navy animate-spin" />
        <p className="text-xs text-text-secondary font-ui font-semibold animate-pulse">Authenticating Admin Session...</p>
      </div>
    );
  }

  const menuItems = [
    { icon: LayoutDashboard, label: 'Analytics', href: '/admin/dashboard' },
    { icon: PackageSearch, label: 'Products', href: '/admin/products' },
    { icon: Tags, label: 'Categories', href: '/admin/categories' },
    { icon: Wand2, label: 'Customizations', href: '/admin/customizations' },
    { icon: ShoppingBag, label: 'Orders', href: '/admin/orders' },
    { icon: LayoutTemplate, label: 'Home Editor', href: '/admin/storefront' },
    { icon: Settings, label: 'Business Settings', href: '/admin/settings' },
    { icon: Users, label: 'User Management', href: '/admin/users' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-black/5 flex flex-col hidden md:flex">
        <div className="h-20 flex items-center px-6 border-b border-black/5">
          <div className="flex flex-col">
            <span className="font-serif font-black text-xl text-primary-navy">Admin Central</span>
            <span className="text-[10px] font-ui tracking-widest text-text-secondary uppercase">Premium Management</span>
          </div>
        </div>
        
        <nav className="flex-1 py-6 px-4 flex flex-col gap-2">
          {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-ui text-sm transition-all ${
                  isActive 
                    ? 'bg-secondary-container text-on-secondary-container font-bold shadow-sm' 
                    : 'text-text-secondary hover:bg-[#FAF7F2] hover:text-primary-navy'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-black/5">
          <button 
            onClick={() => {
              logout();
              router.push('/admin/login');
            }}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg font-ui text-sm text-text-secondary hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-black/5 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <span className="font-ui font-medium text-text-secondary">Dashboard / </span>
            <span className="font-ui font-bold text-primary-navy capitalize">
              {pathname.split('/').pop() || 'Overview'}
            </span>
          </div>
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 bg-primary-navy rounded-full text-white flex items-center justify-center font-bold text-sm">
               {user.name?.charAt(0) || 'A'}
             </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
