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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-800 font-sans">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center">
        <div className="w-16 h-16 mx-auto bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-center text-rose-500 mb-6">
          <AlertTriangle size={32} />
        </div>

        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight mb-2">
          Terjadi Kendala Sistem
        </h2>
        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
          Sistem mendeteksi kendala pada halaman ini. Silakan coba muat ulang atau kembali ke halaman utama.
        </p>

        {error?.message && (
          <div className="p-3 mb-6 bg-slate-50 rounded-xl border border-slate-200 text-left font-mono text-[11px] text-rose-600 break-words max-h-24 overflow-y-auto">
            {error.message}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => reset()}
            className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <RefreshCw size={14} /> Muat Ulang
          </button>
          <Link
            href="/"
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition"
          >
            <Home size={14} /> Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
