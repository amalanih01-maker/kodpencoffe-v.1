'use client';

import React from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Store, 
  TrendingUp, 
  Receipt, 
  Boxes, 
  Users, 
  Package, 
  ArrowRight,
  ShieldCheck,
  Coffee
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';

export default function AdminPage() {
  const { currentUser, outlets, transactions, products, ingredients } = useKodpen();

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';

  if (!isSuperadmin) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center max-w-md mx-auto my-12 shadow-sm">
        <ShieldCheck className="w-16 h-16 text-rose-500 mx-auto mb-4 opacity-80" />
        <h2 className="text-xl font-extrabold text-slate-900 mb-2">Akses Terbatas</h2>
        <p className="text-slate-500 text-xs mb-6">
          Halaman Dashboard Superadmin hanya dapat diakses oleh akun dengan peran Superadmin / Owner.
        </p>
        <Link
          href="/transaksi"
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs inline-flex items-center gap-2"
        >
          Ke Mode Kasir <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const totalOmzet = transactions.reduce((sum, tx) => sum + (Number(tx.total) || 0), 0);
  const totalStruk = transactions.length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Dashboard Superadmin & Analitik Multi-Outlet
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Pantau seluruh omzet, cabang outlet, inventaris, dan transaksi kasir secara terpusat.
        </p>
      </div>

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-indigo-600 mb-2">
            <span className="text-[11px] font-bold uppercase text-slate-400">Total Omzet Keseluruhan</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{formatRupiah(totalOmzet)}</h3>
          <p className="text-[10px] text-slate-400 mt-1">Gabungan seluruh cabang</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-[11px] font-bold uppercase text-slate-400">Total Transaksi Selesai</span>
            <Receipt className="w-4 h-4" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{totalStruk} struk</h3>
          <p className="text-[10px] text-slate-400 mt-1">Aktivitas penjualan kasir</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-[11px] font-bold uppercase text-slate-400">Total Menu Terdaftar</span>
            <Coffee className="w-4 h-4" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{products.length} produk</h3>
          <p className="text-[10px] text-slate-400 mt-1">Katalog produk aktif</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-purple-600 mb-2">
            <span className="text-[11px] font-bold uppercase text-slate-400">Bahan Baku (BOM)</span>
            <Boxes className="w-4 h-4" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{ingredients.length} item</h3>
          <p className="text-[10px] text-slate-400 mt-1">Bahan baku termonitor</p>
        </div>
      </div>

      {/* Outlet Performance Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm">Performa Penjualan per Outlet</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {outlets.map(o => {
            const outletTxs = transactions.filter(t => (t.outletId || (t as any).outlet_id) === o.id);
            const outletOmzet = outletTxs.reduce((sum, t) => sum + (Number(t.total) || 0), 0);
            return (
              <div key={o.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-xs">{o.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700">{o.code}</span>
                </div>
                <p className="text-lg font-black text-indigo-600">{formatRupiah(outletOmzet)}</p>
                <p className="text-[11px] text-slate-500">{outletTxs.length} transaksi berhasil</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/kelola_barang"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md transition flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs group-hover:text-indigo-600 transition">Master Produk & Resep</h4>
              <p className="text-[11px] text-slate-400">Atur menu, harga & resep</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
        </Link>

        <Link
          href="/kelola_shop"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md transition flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs group-hover:text-indigo-600 transition">Manajemen Stok & Bahan</h4>
              <p className="text-[11px] text-slate-400">Restock & cek inventaris</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
        </Link>

        <Link
          href="/validasi"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md transition flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-xs group-hover:text-indigo-600 transition">User & Penugasan</h4>
              <p className="text-[11px] text-slate-400">Akun kasir per outlet</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
        </Link>
      </div>
    </div>
  );
}
