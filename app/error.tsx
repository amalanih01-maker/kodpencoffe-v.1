'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Captured Client Exception:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 text-zinc-100 font-sans">
      <div className="w-full max-w-md bg-[#0D0E12] p-8 rounded-3xl border border-[#D4AF37]/30 shadow-2xl text-center">
        <div className="w-16 h-16 mx-auto bg-[#D4AF37]/15 border border-[#D4AF37]/30 rounded-2xl flex items-center justify-center text-[#D4AF37] mb-6">
          <AlertTriangle size={32} />
        </div>

        <h2 className="text-xl font-extrabold text-[#F3E5AB] tracking-tight mb-2">
          Terjadi Kendala Sistem
        </h2>
        <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
          Sistem mendeteksi kendala pada halaman ini. Silakan coba muat ulang atau kembali ke halaman utama.
        </p>

        {error?.message && (
          <div className="p-3 mb-6 bg-[#07080A] rounded-xl border border-[#D4AF37]/20 text-left font-mono text-[11px] text-rose-400 break-words max-h-24 overflow-y-auto">
            {error.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] font-bold text-xs flex items-center justify-center gap-2 transition"
          >
            <RefreshCw size={14} /> Muat Ulang
          </button>
          <Link
            href="/"
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#141519] hover:bg-zinc-800 border border-[#D4AF37]/25 text-zinc-200 font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <Home size={14} /> Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
