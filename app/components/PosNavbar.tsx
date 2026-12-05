'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Store,
  LayoutDashboard,
  ShoppingBag,
  Receipt,
  LogOut,
  Boxes,
  ClipboardList,
  UserCheck,
} from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

interface PosNavbarProps {
  onOpenHistory?: () => void;
  onOpenDrafts?: () => void;
}

export default function PosNavbar({ onOpenHistory, onOpenDrafts }: PosNavbarProps) {
  const pathname = usePathname();
  const {
    currentUser,
    outlets,
    draftOrders,
    activeOutletId,
    setActiveOutletId,
    handleLogout,
  } = useKodpen();

  const [clockText, setClockText] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const posOutletId =
    !isSuperadmin && currentUser?.outlet_id
      ? currentUser.outlet_id
      : activeOutletId === 'ALL'
      ? outlets[0]?.id || 'OUTLET_1'
      : activeOutletId;

  const activeOutlet = outlets.find(o => o.id === posOutletId) || outlets[0];
  const outletDraftCount = draftOrders.filter(d => d.outletId === posOutletId).length;
  const isOnPos = pathname === '/' || pathname === '/transaksi' || pathname === '/shop';
  const isOnStock = pathname === '/kelola_shop';
  const isOnCustomers = pathname === '/pelanggan';

  return (
    <header className="bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand + Active Outlet Badge + Live Clock */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-bold text-zinc-900 text-sm sm:text-base tracking-tight">
                Kodpen Coffee
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-800 text-[11px] font-semibold">
                {activeOutlet?.name || 'Outlet 1 - Pusat'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 font-medium">
              {clockText || 'Memuat waktu...'}
            </p>
          </div>
        </div>

        {/* Center: Mode Switcher */}
        {isSuperadmin ? (
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 flex items-center gap-1.5 transition"
            >
              <LayoutDashboard className="w-4 h-4 text-zinc-500" />
              <span>Dashboard Superadmin</span>
            </Link>
            <Link
              href="/transaksi"
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                isOnPos
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-zinc-100 text-zinc-700 border border-zinc-200'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Mode Kasir (POS)</span>
            </Link>
            <Link
              href="/pelanggan"
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                isOnCustomers
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Daftar Pelanggan</span>
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/transaksi"
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                isOnPos
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Mode Kasir (POS)</span>
            </Link>
            <Link
              href="/pelanggan"
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                isOnCustomers
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Pelanggan</span>
            </Link>
            <Link
              href="/kelola_shop"
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                isOnStock
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>Stok Bahan Baku</span>
            </Link>
          </div>
        )}

        {/* Right: Simulation (Superadmin), Draft Pesanan, Riwayat Outlet, Profile & Keluar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isSuperadmin && (
            <select
              value={posOutletId}
              onChange={(e) => setActiveOutletId(e.target.value)}
              className="text-xs font-semibold text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 cursor-pointer"
            >
              {outlets.map(o => (
                <option key={o.id} value={o.id}>
                  Simulasi: {o.name}
                </option>
              ))}
            </select>
          )}

          {onOpenDrafts && (
            <button
              type="button"
              onClick={onOpenDrafts}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <ClipboardList className="w-3.5 h-3.5 text-zinc-600" />
              <span>Draft Pesanan</span>
              {outletDraftCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold leading-none">
                  {outletDraftCount}
                </span>
              )}
            </button>
          )}

          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Receipt className="w-3.5 h-3.5 text-zinc-600" />
              <span>Riwayat Outlet</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-zinc-200">
            <div className="text-right">
              <p className="font-bold text-zinc-900 text-xs leading-tight">
                {currentUser?.name || 'Kasir'}
              </p>
              <p className="text-[10px] text-zinc-500 font-semibold">
                {isSuperadmin ? 'Superadmin (All Access)' : 'Kasir Outlet'}
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {currentUser?.name?.charAt(0) || 'K'}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
