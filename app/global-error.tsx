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
      <body className="min-h-screen bg-zinc-50 flex items-center justify-center p-6 text-zinc-900 font-sans">
        <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm text-center">
          <div className="w-16 h-16 mx-auto bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center text-amber-600 mb-6">
            <AlertTriangle size={32} />
          </div>

          <h2 className="text-xl font-bold text-zinc-900 tracking-tight mb-2">
            Kesalahan Kritis Aplikasi
          </h2>
          <p className="text-xs text-zinc-500 mb-6">
            Terjadi kesalahan pada tingkat root aplikasi. Silakan muat ulang halaman.
          </p>

          <button
            onClick={() => reset()}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <RefreshCw size={14} /> Muat Ulang Halaman
          </button>
        </div>
      </body>
    </html>
  );
}
