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
    handleLogout 
  } = useKodpen();

  const outlet = outlets.find(o => o.id === activeOutletId);

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
      <div className="bg-[#0B0C0E] rounded-3xl border border-[#D4AF37]/25 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-[#D4AF37]/15">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#F3E5AB] to-[#D4AF37] text-[#050505] flex items-center justify-center font-black text-2xl shadow-lg shadow-[#D4AF37]/20">
            {currentUser?.name?.charAt(0) || 'K'}
          </div>
          <div>
            <h2 className="text-xl font-black text-[#F3E5AB]">{currentUser?.name || 'Kasir'}</h2>
            <p className="text-xs text-zinc-400 font-mono">@{currentUser?.username || 'kasir'}</p>
            <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#F3E5AB] text-[10px] font-bold">
              {currentUser?.role || 'KASIR'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#121318] border border-[#D4AF37]/20 space-y-1">
            <span className="text-[11px] font-bold text-zinc-400 uppercase flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-[#D4AF37]" /> Penugasan Outlet
            </span>
            <p className="font-bold text-[#F3E5AB] text-sm">
              {currentUser?.role === 'SUPERADMIN' ? 'Akses Semua Outlet' : outlet?.name || '-'}
            </p>
            <p className="text-[11px] text-zinc-400">{outlet?.address || 'Pusat Kota'}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#121318] border border-[#D4AF37]/20 space-y-1">
            <span className="text-[11px] font-bold text-zinc-400 uppercase flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#D4AF37]" /> Database Cloud
            </span>
            <p className="font-bold text-zinc-100 text-sm flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isSupabaseConnected ? 'bg-[#D4AF37]' : 'bg-zinc-500'}`} />
              {isSupabaseConnected ? 'Tersambung ke Supabase' : 'Mode Offline / Lokal'}
            </p>
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="text-[11px] font-bold text-[#D4AF37] hover:text-[#F3E5AB] mt-1 inline-block transition"
            >
              Ubah Kredensial Database →
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[#D4AF37]/15 flex justify-end">
          <button
            type="button"
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-300 font-bold text-xs flex items-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" /> Keluar dari Sesi Kasir
          </button>
        </div>
      </div>
    </div>
  );
}
