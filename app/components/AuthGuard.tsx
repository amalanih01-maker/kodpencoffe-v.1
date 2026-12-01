'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useKodpen } from '@/lib/KodpenContext';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import ClientErrorBoundary from '@/app/components/ClientErrorBoundary';
import { Loader2 } from 'lucide-react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUser, authLoading } = useKodpen();
  const pathname = usePathname();
  const router = useRouter();

  const isLoginPage = pathname === '/login';
  const isPosMode = pathname === '/' || pathname === '/transaksi' || pathname === '/shop';
  const isKasir = currentUser?.role !== 'SUPERADMIN';

  useEffect(() => {
    if (authLoading) return;
    if (!currentUser && !isLoginPage) {
      router.replace('/login');
      return;
    }
    // User Kasir hanya boleh mengakses Mode Kasir (POS)
    if (currentUser && isKasir && !isLoginPage && !isPosMode) {
      router.replace('/transaksi');
    }
  }, [currentUser, authLoading, isLoginPage, isKasir, isPosMode, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!currentUser && !isLoginPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (currentUser && isKasir && !isLoginPage && !isPosMode) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  // Halaman Login & Mode Kasir (POS) tampil full-screen tanpa Sidebar Dashboard
  if (isLoginPage || isPosMode || isKasir) {
    return (
      <ClientErrorBoundary>
        {children}
      </ClientErrorBoundary>
    );
  }

  // Layout Dashboard Superadmin (Sidebar + Header)
  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <ClientErrorBoundary>
            {children}
          </ClientErrorBoundary>
        </main>
      </div>
    </div>
  );
}
