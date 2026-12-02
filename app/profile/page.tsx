'use client';

import React from 'react';
import { Store, Database, LogOut } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function ProfilePage() {
  const {
    currentUser,
    activeOutletId,
    outlets,
    isSupabaseConnected,
    setIsSupabaseModalOpen,
    handleLogout,
  } = useKodpen();

  const outlet = outlets.find(o => o.id === activeOutletId);

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-zinc-100">
          <div className="w-16 h-16 rounded-3xl bg-emerald-600 text-white flex items-center justify-center font-bold text-2xl shadow-xs">
            {currentUser?.name?.charAt(0) || 'K'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900">
              {currentUser?.name || 'Kasir'}
            </h2>
            <p className="text-xs text-zinc-500 font-mono">
              @{currentUser?.username || 'kasir'}
            </p>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 text-[10px] font-bold">
              {currentUser?.role || 'KASIR'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
            <span className="text-[11px] font-bold text-zinc-500 uppercase flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-zinc-600" /> Penugasan Outlet
            </span>
            <p className="font-bold text-zinc-900 text-sm">
              {currentUser?.role === 'SUPERADMIN'
                ? 'Akses Semua Outlet'
                : outlet?.name || '-'}
            </p>
            <p className="text-[11px] text-zinc-500">
              {outlet?.address || 'Pusat Kota'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-1">
            <span className="text-[11px] font-bold text-zinc-500 uppercase flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-zinc-600" /> Database Cloud
            </span>
            <p className="font-bold text-zinc-900 text-sm flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isSupabaseConnected ? 'bg-emerald-500' : 'bg-zinc-400'
                }`}
              />
              {isSupabaseConnected
                ? 'Tersambung ke Supabase'
                : 'Mode Offline / Lokal'}
            </p>
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="text-[11px] font-semibold text-zinc-700 hover:text-zinc-950 mt-1 inline-block transition underline"
            >
              Ubah Kredensial Database →
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-100 flex justify-end">
          <button
            type="button"
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 font-semibold text-xs flex items-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" /> Keluar dari Sesi Kasir
          </button>
        </div>
      </div>
    </div>
  );
}
