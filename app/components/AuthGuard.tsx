'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useKodpen } from '@/lib/KodpenContext';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import PosNavbar from '@/app/components/PosNavbar';
import ClientErrorBoundary from '@/app/components/ClientErrorBoundary';
import { Loader2 } from 'lucide-react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUser, authLoading } = useKodpen();
  const pathname = usePathname();
  const router = useRouter();

  const isLoginPage = pathname === '/login';
  const isCustomerOrderPage = pathname === '/order' || pathname.startsWith('/order/');
  const isPublicPage = isLoginPage || isCustomerOrderPage;
  const isPosMode = pathname === '/' || pathname === '/transaksi' || pathname === '/shop';
  const isStockPage = pathname === '/kelola_shop';
  const isCustomersPage = pathname === '/pelanggan';
  const isKasir = currentUser?.role !== 'SUPERADMIN';
  const isKasirAllowed = isPosMode || isStockPage || isCustomersPage;

  useEffect(() => {
    if (authLoading || isCustomerOrderPage) return;
    if (!currentUser && !isLoginPage) {
      router.replace('/login');
      return;
    }
    // User Kasir hanya boleh mengakses Mode Kasir (POS) dan Stok Bahan Baku
    if (currentUser && isKasir && !isLoginPage && !isKasirAllowed) {
      router.replace('/transaksi');
    }
  }, [currentUser, authLoading, isLoginPage, isCustomerOrderPage, isKasir, isKasirAllowed, router]);

  if (isCustomerOrderPage) {
    return (
      <ClientErrorBoundary>
        {children}
      </ClientErrorBoundary>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
      </div>
    );
  }

  if (!currentUser && !isPublicPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
      </div>
    );
  }

  if (currentUser && isKasir && !isPublicPage && !isKasirAllowed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
      </div>
    );
  }

  // Halaman Login & Mode Kasir (POS) tampil full-screen tanpa Sidebar Dashboard
  if (isLoginPage || isPosMode) {
    return (
      <ClientErrorBoundary>
        {children}
      </ClientErrorBoundary>
    );
  }

  // User Kasir di halaman Stok Bahan Baku (/kelola_shop) atau Daftar Pelanggan (/pelanggan) memakai Top Navbar POS
  if (isKasir && (isStockPage || isCustomersPage)) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col">
        <PosNavbar />
        <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6">
          <ClientErrorBoundary>
            {children}
          </ClientErrorBoundary>
        </main>
      </div>
    );
  }

  // Layout Dashboard Superadmin (Sidebar + Header)
  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-zinc-50 text-zinc-900">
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
