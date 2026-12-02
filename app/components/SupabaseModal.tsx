'use client';

import React, { useState, useEffect } from 'react';
import { X, Database, Check, RefreshCw, KeyRound, Globe } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';
import { setSupabaseConfig, clearSupabaseConfig } from '@/lib/supabase';

export default function SupabaseModal() {
  const { isSupabaseModalOpen, setIsSupabaseModalOpen, syncFromSupabase, showToast } = useKodpen();
  const [url, setUrl] = useState('');
  const [key, setKey] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved =
        localStorage.getItem('KODPEN_SB_CONFIG') ||
        localStorage.getItem('NUSANTARA_SB_CONFIG');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setUrl(parsed.url || '');
          setKey(parsed.key || '');
        } catch (e) {}
      }
    }
  }, [isSupabaseModalOpen]);

  if (!isSupabaseModalOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !key) {
      showToast('Project URL dan Anon Key wajib diisi!', 'warning');
      return;
    }

    setIsTesting(true);
    try {
      setSupabaseConfig(url.trim(), key.trim());
      await syncFromSupabase(true);
      setIsSupabaseModalOpen(false);
    } catch (err: any) {
      showToast('Gagal menghubungkan: ' + err.message, 'error');
    } finally {
      setIsTesting(false);
    }
  };

  const handleReset = () => {
    clearSupabaseConfig();
    setUrl('');
    setKey('');
    showToast('Konfigurasi Supabase telah direset ke mode offline.', 'info');
    setIsSupabaseModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-zinc-200">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-800 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-base">Konfigurasi Supabase</h3>
              <p className="text-[11px] text-zinc-500">
                Hubungkan database cloud Kodpen Coffee
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsSupabaseModalOpen(false)}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-zinc-500" /> PROJECT URL
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xyzcompany.supabase.co"
              className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-800 mb-1 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-zinc-500" /> ANON PUBLIC KEY
            </label>
            <textarea
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              rows={3}
              className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition resize-none"
              required
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold transition"
            >
              Reset Lokal
            </button>
            <button
              type="submit"
              disabled={isTesting}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-2 disabled:opacity-60"
            >
              {isTesting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{isTesting ? 'Menghubungkan...' : 'Simpan & Hubungkan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
