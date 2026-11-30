import type { Metadata } from 'next';
import './globals.css';
import { KodpenProvider } from '@/lib/KodpenContext';
import AuthGuard from '@/app/components/AuthGuard';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import ClientErrorBoundary from '@/app/components/ClientErrorBoundary';
import Toast from '@/app/components/Toast';
import SupabaseModal from '@/app/components/SupabaseModal';
import ReceiptModal from '@/app/components/ReceiptModal';

export const metadata: Metadata = {
  title: 'Kodpen Coffee - Point of Sale & Multi-Outlet System',
  description: 'Sistem Kasir Modern, Inventaris Bahan Baku BOM, & Multi-Outlet Kodpen Coffee.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="bg-slate-50 text-slate-800 antialiased selection:bg-indigo-500 selection:text-white">
        <KodpenProvider>
          <AuthGuard>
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
          </AuthGuard>
          <Toast />
          <SupabaseModal />
          <ReceiptModal />
        </KodpenProvider>
      </body>
    </html>
  );
}
