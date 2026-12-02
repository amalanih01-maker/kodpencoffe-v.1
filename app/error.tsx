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
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6 text-zinc-900 font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm text-center">
        <div className="w-16 h-16 mx-auto bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center text-amber-600 mb-6">
          <AlertTriangle size={32} />
        </div>

        <h2 className="text-xl font-bold text-zinc-900 tracking-tight mb-2">
          Terjadi Kendala Sistem
        </h2>
        <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
          Sistem mendeteksi kendala pada halaman ini. Silakan coba muat ulang atau kembali ke halaman utama.
        </p>

        {error?.message && (
          <div className="p-3 mb-6 bg-zinc-50 rounded-xl border border-zinc-200 text-left font-mono text-[11px] text-rose-600 break-words max-h-24 overflow-y-auto">
            {error.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <RefreshCw size={14} /> Muat Ulang
          </button>
          <Link
            href="/"
            className="flex-1 py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <Home size={14} /> Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
