'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Coffee, Lock, User, LogIn, Store, ShieldCheck } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function LoginPage() {
  const { users, outlets, setCurrentUser, showToast } = useKodpen();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [selectedOutlet, setSelectedOutlet] = useState('OUTLET_1');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
    if (!found) {
      showToast('Username tidak ditemukan!', 'error');
      return;
    }
    if (found.password && found.password !== password) {
      showToast('Password salah!', 'error');
      return;
    }
    if (!found.active) {
      showToast('Akun ini dinonaktifkan oleh Administrator!', 'warning');
      return;
    }

    setCurrentUser(found);
    showToast(`Selamat datang, ${found.name}!`, 'success');
    if (found.role === 'SUPERADMIN') {
      router.push('/admin');
    } else {
      router.push('/transaksi');
    }
  };

  const handleQuickLogin = (u: any) => {
    setCurrentUser(u);
    showToast(`Login cepat sebagai ${u.name}!`, 'success');
    if (u.role === 'SUPERADMIN') {
      router.push('/admin');
    } else {
      router.push('/transaksi');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-200">
            <Coffee className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Kodpen Coffee POS</h2>
          <p className="text-xs text-slate-500">Masuk untuk memulai sesi kasir atau kelola outlet</p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Username Kasir / Admin:</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="superadmin / kasir1"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password:</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-indigo-200 transition"
          >
            <LogIn className="w-4 h-4" /> Masuk ke Sistem
          </button>
        </form>

        {/* Quick Shift Login */}
        <div className="pt-4 border-t border-slate-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center mb-3">
            Atau Pilih Akun Pergantian Shift Kasir:
          </p>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {users.map(u => (
              <button
                key={u.id}
                type="button"
                onClick={() => handleQuickLogin(u)}
                className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-left flex items-center justify-between transition group"
              >
                <div>
                  <span className="font-bold text-slate-800 text-xs block group-hover:text-indigo-600 transition">
                    {u.name}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {u.role === 'SUPERADMIN' ? 'Semua Outlet (Superadmin)' : outlets.find(o => o.id === u.outlet_id)?.name || 'Kasir'}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                  Pilih →
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
