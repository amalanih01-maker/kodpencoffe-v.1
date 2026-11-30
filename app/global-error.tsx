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
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-800 font-sans">
        <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center">
          <div className="w-16 h-16 mx-auto bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-center text-rose-500 mb-6">
            <AlertTriangle size={32} />
          </div>

          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight mb-2">
            Kesalahan Kritis Aplikasi
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Terjadi kesalahan pada tingkat root aplikasi. Silakan muat ulang halaman.
          </p>

          <button
            onClick={() => reset()}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <RefreshCw size={14} /> Muat Ulang Halaman
          </button>
        </div>
      </body>
    </html>
  );
}
