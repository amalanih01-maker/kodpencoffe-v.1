'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Coffee, Lock, User, LogIn, ArrowRight } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function LoginPage() {
  const { users, currentUser, setCurrentUser, showToast } = useKodpen();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase()
    );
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
    router.push(found.role === 'SUPERADMIN' ? '/admin' : '/transaksi');
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4">
      {currentUser && (
        <Link
          href={currentUser.role === 'SUPERADMIN' ? '/admin' : '/transaksi'}
          className="mb-4 px-4 py-2 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-800 text-xs font-semibold inline-flex items-center gap-2 shadow-2xs transition"
        >
          <span>Masuk sebagai {currentUser.name} • Kembali ke Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-600" />
        </Link>
      )}

      <div className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-xs">
            <Coffee className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">
            Kodpen Coffee POS
          </h2>
          <p className="text-xs text-zinc-500">
            Masuk untuk memulai sesi kasir atau kelola outlet
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Username Kasir / Admin:
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="superadmin / kasir1"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Password:
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 font-mono"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition"
          >
            <LogIn className="w-4 h-4" /> Masuk ke Sistem
          </button>
        </form>
      </div>
    </div>
  );
}
