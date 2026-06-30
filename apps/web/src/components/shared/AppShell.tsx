'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  
  // Routes that should NOT show the global layout navbar/footer
  const isCmsRoute = pathname?.startsWith('/admin');
  const isAuthRoute = pathname?.startsWith('/login') || pathname?.startsWith('/register');
  const hideLayout = isCmsRoute || isAuthRoute;

  if (hideLayout) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF7F2]">
      <Navbar />
      <main className="flex-1 w-full flex flex-col pb-16 md:pb-0">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
