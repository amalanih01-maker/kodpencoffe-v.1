import type { Metadata } from 'next';
import './globals.css';
import { KodpenProvider } from '@/lib/KodpenContext';
import AuthGuard from '@/app/components/AuthGuard';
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
      <body className="bg-[#050505] text-zinc-100 antialiased selection:bg-[#D4AF37]/30 selection:text-[#F3E5AB]">
        <KodpenProvider>
          <AuthGuard>
            {children}
          </AuthGuard>
          <Toast />
          <SupabaseModal />
          <ReceiptModal />
        </KodpenProvider>
      </body>
    </html>
  );
}
