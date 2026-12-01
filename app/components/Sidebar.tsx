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
  Users, 
  User, 
  Menu, 
  X, 
  LogOut, 
  Database,
  Store
} from 'lucide-react';
import { useKodpen } from '@/lib/KodpenContext';

export default function Sidebar() {
  const pathname = usePathname();
  const { currentUser, activeOutletId, outlets, handleLogout, setIsSupabaseModalOpen, isSupabaseConnected } = useKodpen();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeOutlet = outlets.find(o => o.id === activeOutletId);
  const isSuperadmin = currentUser?.role === 'SUPERADMIN';

  const navItems = [
    { href: '/transaksi', label: 'Mode Kasir (POS)', icon: ShoppingCart },
    { href: '/riwayat', label: 'Riwayat Transaksi', icon: Receipt },
    { href: '/kelola_barang', label: 'Master Produk & Resep', icon: Package },
    { href: '/kelola_shop', label: 'Stok Bahan Baku', icon: Boxes },
  ];

  const adminNavItems = [
    { href: '/admin', label: 'Dashboard Superadmin', icon: LayoutDashboard },
    { href: '/validasi', label: 'User & Penugasan', icon: Users },
  ];

  const isActive = (path: string) => {
    if (path === '/transaksi' && (pathname === '/transaksi' || pathname === '/shop' || pathname === '/')) return true;
    if (path === '/kelola_barang' && (pathname === '/kelola_barang' || pathname === '/items')) return true;
    return pathname.startsWith(path);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between z-40 sticky top-0 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-slate-900 text-sm tracking-tight block">Kodpen Coffee</span>
            <span className="text-[10px] text-slate-500 block truncate max-w-[150px]">
              {activeOutletId === 'ALL' ? `Semua Outlet (${outlets.length} Cabang)` : activeOutlet?.name}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSupabaseModalOpen(true)}
            className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              isSupabaseConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
            }`}
          >
            <Database className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-900/50 backdrop-blur-2xs z-40"
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed lg:static top-0 bottom-0 left-0 z-50
        w-64 bg-white border-r border-slate-200 flex flex-col justify-between
        transition-transform duration-200 ease-in-out
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-4 sm:p-5 flex flex-col h-full overflow-y-auto">
          {/* Brand Header */}
          <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200 shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
            <div className="overflow-hidden">
              <h1 className="font-extrabold text-slate-900 text-base tracking-tight leading-tight">Kodpen Coffee</h1>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                {activeOutletId === 'ALL' ? `Semua Outlet (${outlets.length} Cabang)` : activeOutlet?.name || 'Superadmin POS'}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="mt-5 space-y-1 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">Menu Kasir & Toko</p>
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
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {isSuperadmin && (
              <>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 pt-5 mb-2">Panel Superadmin</p>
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
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200' 
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </>
            )}
          </nav>

          {/* Bottom Profile & Supabase Status */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <button
              type="button"
              onClick={() => setIsSupabaseModalOpen(true)}
              className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-700 text-xs font-medium flex items-center justify-between transition"
            >
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-indigo-600" />
                <span className="font-semibold text-[11px]">Database Cloud</span>
              </div>
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md ${
                isSupabaseConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isSupabaseConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {isSupabaseConnected ? 'Terkoneksi' : 'Lokal'}
              </span>
            </button>

            <Link
              href="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs">
                  {currentUser?.name?.charAt(0) || 'K'}
                </div>
                <div className="text-left overflow-hidden">
                  <p className="font-bold text-slate-800 text-xs truncate max-w-[110px]">{currentUser?.name || 'Kasir'}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{currentUser?.role || 'KASIR'}</p>
                </div>
              </div>
              <User className="w-4 h-4 text-slate-400" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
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
