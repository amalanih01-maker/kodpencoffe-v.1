'use client';

import React from 'react';
import { RefreshCw, Database, Store } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function Header() {
  const { 
    currentUser, 
    activeOutletId, 
    setActiveOutletId, 
    outlets, 
    syncFromSupabase, 
    isSyncing, 
    isSupabaseConnected, 
    setIsSupabaseModalOpen 
  } = useKodpen();

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';

  return (
    <header className="bg-[#0B0C0E] border-b border-[#D4AF37]/20 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {isSuperadmin ? (
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs font-semibold text-zinc-400">Pilih Outlet:</span>
            <select
              value={activeOutletId}
              onChange={(e) => setActiveOutletId(e.target.value)}
              className="text-xs font-bold text-[#F3E5AB] bg-[#141519] hover:bg-[#1B1D24] border border-[#D4AF37]/30 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition cursor-pointer"
            >
              <option value="ALL">Semua Outlet ({outlets.length} Cabang)</option>
              {outlets.map(o => (
                <option key={o.id} value={o.id}>{o.name} ({o.code})</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F3E5AB] text-xs font-bold">
            <Store className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>{outlets.find(o => o.id === activeOutletId)?.name || 'Outlet Aktif'}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => syncFromSupabase(true)}
          disabled={isSyncing}
          className="px-3 py-1.5 rounded-xl bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/25 text-zinc-200 hover:text-[#F3E5AB] text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#D4AF37] ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Sinkron...' : 'Sinkronisasi'}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsSupabaseModalOpen(true)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
            isSupabaseConnected 
              ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#F3E5AB]' 
              : 'bg-zinc-900 border-zinc-700 text-zinc-300'
          }`}
        >
          <Database className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>{isSupabaseConnected ? 'Supabase Online' : 'Konfigurasi DB'}</span>
        </button>
      </div>
    </header>
  );
}
