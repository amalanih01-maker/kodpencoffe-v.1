'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Coffee, Lock, User, LogIn, ArrowRight } from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function LoginPage() {
  const {
    users,
    currentUser,
    setCurrentUser,
    showToast
  } = useKodpen();
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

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
    router.push(found.role === 'SUPERADMIN' ? '/admin' : '/transaksi');
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-4">
      {currentUser && (
        <Link
          href={currentUser.role === 'SUPERADMIN' ? '/admin' : '/transaksi'}
          className="mb-4 px-4 py-2 rounded-full bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/35 text-[#F3E5AB] text-xs font-bold inline-flex items-center gap-2 transition"
        >
          <span>Masuk sebagai {currentUser.name} • Kembali ke Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
        </Link>
      )}

      <div className="w-full max-w-md bg-[#0D0E12] rounded-3xl border border-[#D4AF37]/30 p-6 sm:p-8 shadow-2xl shadow-black space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F3E5AB] to-[#D4AF37] text-[#050505] flex items-center justify-center mx-auto shadow-lg shadow-[#D4AF37]/20">
            <Coffee className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black text-[#F3E5AB] tracking-tight">Kodpen Coffee POS</h2>
          <p className="text-xs text-zinc-400">Masuk untuk memulai sesi kasir atau kelola outlet</p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Username Kasir / Admin:</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="superadmin / kasir1"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] font-mono"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Password:</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] font-mono"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm shadow-[#D4AF37]/20 transition"
          >
            <LogIn className="w-4 h-4" /> Masuk ke Sistem
          </button>
        </form>
      </div>
    </div>
  );
}
