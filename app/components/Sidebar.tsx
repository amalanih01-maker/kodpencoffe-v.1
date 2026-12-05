'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Coffee,
  ShoppingCart,
  Receipt,
  Package,
  Boxes,
  LayoutDashboard,
  Wallet,
  Users,
  User,
  Store,
  Menu,
  X,
  LogOut,
  Database,
  UserCheck,
} from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function Sidebar() {
  const pathname = usePathname();
  const {
    currentUser,
    activeOutletId,
    outlets,
    handleLogout,
    setIsSupabaseModalOpen,
    isSupabaseConnected,
  } = useKodpen();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeOutlet = outlets.find(o => o.id === activeOutletId);
  const isSuperadmin = currentUser?.role === 'SUPERADMIN';

  const navItems = [
    { href: '/transaksi', label: 'Mode Kasir (POS)', icon: ShoppingCart },
    { href: '/pelanggan', label: 'Daftar Pelanggan', icon: UserCheck },
    { href: '/riwayat', label: 'Riwayat Transaksi', icon: Receipt },
    { href: '/kelola_barang', label: 'Master Produk & Resep', icon: Package },
    { href: '/kelola_shop', label: 'Stok Bahan Baku', icon: Boxes },
  ];

  const adminNavItems = [
    { href: '/admin', label: 'Dashboard Superadmin', icon: LayoutDashboard },
    { href: '/keuangan', label: 'Dashboard Keuangan', icon: Wallet },
    { href: '/outlet', label: 'Kelola Outlet', icon: Store },
    { href: '/validasi', label: 'User & Penugasan', icon: Users },
  ];

  const isActive = (path: string) => {
    if (
      path === '/transaksi' &&
      (pathname === '/transaksi' || pathname === '/shop' || pathname === '/')
    )
      return true;
    if (
      path === '/kelola_barang' &&
      (pathname === '/kelola_barang' || pathname === '/items')
    )
      return true;
    return pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden bg-white border-b border-zinc-200 px-4 py-3 flex items-center justify-between z-40 sticky top-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-xs">
            <Coffee className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-zinc-900 text-sm tracking-tight block">
              Kodpen Coffee
            </span>
            <span className="text-[10px] text-zinc-500 block truncate max-w-[150px]">
              {activeOutletId === 'ALL'
                ? `Semua Outlet (${outlets.length} Cabang)`
                : activeOutlet?.name}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSupabaseModalOpen(true)}
            className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border ${
              isSupabaseConnected
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-zinc-50 border-zinc-200 text-zinc-500'
            }`}
          >
            <Database className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-zinc-950/35 backdrop-blur-2xs z-40"
        />
      )}

      {/* Sidebar Navigation (Clean Minimalis) */}
      <aside
        className={`
        fixed lg:static top-0 bottom-0 left-0 z-50
        w-64 bg-white border-r border-zinc-200 flex flex-col justify-between
        transition-transform duration-200 ease-in-out
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
      >
        <div className="p-4 sm:p-5 flex flex-col h-full overflow-y-auto">
          {/* Brand Header */}
          <div className="flex items-center gap-3 pb-5 border-b border-zinc-100">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <h1 className="font-bold text-zinc-900 text-base tracking-tight leading-tight">
                Kodpen Coffee
              </h1>
              <p className="text-[11px] text-zinc-500 font-medium truncate">
                {activeOutletId === 'ALL'
                  ? `Semua Outlet (${outlets.length} Cabang)`
                  : activeOutlet?.name || 'Superadmin POS'}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="mt-5 space-y-1 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 mb-2">
              Menu Kasir & Toko
            </p>
            {navItems.map(item => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${active ? 'text-white' : 'text-zinc-500'}`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {isSuperadmin && (
              <>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 pt-5 mb-2">
                  Panel Superadmin
                </p>
                {adminNavItems.map(item => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                        active
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${active ? 'text-white' : 'text-zinc-500'}`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </>
            )}
          </nav>

          {/* Bottom Profile & Supabase Status */}
          <div className="pt-4 border-t border-zinc-100 space-y-2">
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="w-full py-2 px-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-medium flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-zinc-500" />
                <span className="font-semibold text-[11px]">Database Cloud</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  isSupabaseConnected
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-zinc-200/70 text-zinc-600'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isSupabaseConnected ? 'bg-emerald-500' : 'bg-zinc-400'
                  }`}
                />
                {isSupabaseConnected ? 'Terkoneksi' : 'Lokal'}
              </span>
            </button>

            <Link
              href="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-zinc-100 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                  {currentUser?.name?.charAt(0) || 'K'}
                </div>
                <div className="text-left overflow-hidden">
                  <p className="font-bold text-zinc-900 text-xs truncate max-w-[110px]">
                    {currentUser?.name || 'Kasir'}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-semibold">
                    {currentUser?.role || 'KASIR'}
                  </p>
                </div>
              </div>
              <User className="w-4 h-4 text-zinc-400" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
