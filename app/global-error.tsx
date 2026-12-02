'use client';

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#050505] flex items-center justify-center p-6 text-zinc-100 font-sans">
        <div className="w-full max-w-md bg-[#0D0E12] p-8 rounded-3xl border border-[#D4AF37]/30 shadow-2xl text-center">
          <div className="w-16 h-16 mx-auto bg-[#D4AF37]/15 border border-[#D4AF37]/30 rounded-2xl flex items-center justify-center text-[#D4AF37] mb-6">
            <AlertTriangle size={32} />
          </div>

          <h2 className="text-xl font-extrabold text-[#F3E5AB] tracking-tight mb-2">
            Kesalahan Kritis Aplikasi
          </h2>
          <p className="text-xs text-zinc-400 mb-6">
            Terjadi kesalahan pada tingkat root aplikasi. Silakan muat ulang halaman.
          </p>

          <button
            onClick={() => reset()}
            className="w-full py-2.5 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] font-bold text-xs flex items-center justify-center gap-2 transition"
          >
            <RefreshCw size={14} /> Muat Ulang Halaman
          </button>
        </div>
      </body>
    </html>
  );
}
