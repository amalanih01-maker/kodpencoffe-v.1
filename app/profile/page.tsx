'use client';

import React from 'react';
import { User, Store, Shield, Database, LogOut, Coffee } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function ProfilePage() {
  const { 
    currentUser, 
    activeOutletId, 
    outlets, 
    isSupabaseConnected, 
    setIsSupabaseModalOpen, 
    handleLogout 
  } = useKodpen();

  const outlet = outlets.find(o => o.id === activeOutletId);

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-3xl bg-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-indigo-200">
            {currentUser?.name?.charAt(0) || 'K'}
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">{currentUser?.name || 'Kasir'}</h2>
            <p className="text-xs text-slate-500 font-mono">@{currentUser?.username || 'kasir'}</p>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">
              {currentUser?.role || 'KASIR'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-indigo-600" /> Penugasan Outlet
            </span>
            <p className="font-bold text-slate-800 text-sm">
              {currentUser?.role === 'SUPERADMIN' ? 'Akses Semua Outlet' : outlet?.name || '-'}
            </p>
            <p className="text-[11px] text-slate-500">{outlet?.address || 'Pusat Kota'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-indigo-600" /> Database Cloud
            </span>
            <p className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isSupabaseConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {isSupabaseConnected ? 'Tersambung ke Supabase' : 'Mode Offline / Lokal'}
            </p>
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 mt-1 inline-block"
            >
              Ubah Kredensial Database →
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" /> Keluar dari Sesi Kasir
          </button>
        </div>
      </div>
    </div>
  );
}
