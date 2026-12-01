'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Store, 
  TrendingUp, 
  Receipt, 
  Boxes, 
  Users, 
  Package, 
  ArrowRight,
  ShieldCheck,
  Coffee,
  Printer
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';

export default function AdminPage() {
  const { 
    currentUser, 
    outlets, 
    transactions, 
    products, 
    ingredients, 
    ingredientStocks, 
    activeOutletId, 
    setActiveOutletId,
    setActiveReceiptTx
  } = useKodpen();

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

  const isAllOutlets = activeOutletId === 'ALL';
  const selectedOutlet = outlets.find(o => o.id === activeOutletId);

  const filteredTransactions = isAllOutlets
    ? transactions
    : transactions.filter(t => (t.outletId || (t as any).outlet_id || 'OUTLET_1') === activeOutletId);

  const totalOmzet = filteredTransactions.reduce((sum, tx) => sum + (Number(tx.total) || 0), 0);
  const totalStruk = filteredTransactions.length;

  const displayedOutlets = isAllOutlets
    ? outlets
    : outlets.filter(o => o.id === activeOutletId);

  const lowStockCount = ingredients.filter(ing => {
    const minAlert = ing.min_stock ?? ing.minStock ?? 0;
    if (isAllOutlets) {
      return outlets.some(o => (ingredientStocks[o.id]?.[ing.id] ?? 0) <= minAlert);
    }
    return (ingredientStocks[activeOutletId]?.[ing.id] ?? 0) <= minAlert;
  }).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {isAllOutlets
                ? 'Dashboard Superadmin & Analitik Multi-Outlet'
                : `Dashboard • ${selectedOutlet?.name || 'Outlet'}`}
            </h2>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
              isAllOutlets
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                : 'bg-indigo-50 border border-indigo-200 text-indigo-700'
            }`}>
              {isAllOutlets ? `Semua Outlet (${outlets.length} Cabang)` : `${selectedOutlet?.code || ''}`}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isAllOutlets
              ? 'Pantau seluruh omzet, cabang outlet, inventaris, dan transaksi kasir secara terpusat.'
              : `Menampilkan analitik penjualan, stok bahan baku, dan riwayat khusus ${selectedOutlet?.name}.`}
          </p>
        </div>

        {!isAllOutlets && (
          <button
            type="button"
            onClick={() => setActiveOutletId('ALL')}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto transition"
          >
            <Store className="w-3.5 h-3.5 text-indigo-600" />
            <span>Lihat Semua Outlet</span>
          </button>
        )}
      </div>

      {/* Top 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-indigo-600 mb-2">
            <span className="text-[11px] font-bold uppercase text-slate-400">
              {isAllOutlets ? 'Total Omzet Keseluruhan' : 'Omzet Outlet'}
            </span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{formatRupiah(totalOmzet)}</h3>
          <p className="text-[10px] text-slate-400 mt-1">
            {isAllOutlets ? 'Gabungan seluruh cabang' : selectedOutlet?.name}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-[11px] font-bold uppercase text-slate-400">Total Transaksi Selesai</span>
            <Receipt className="w-4 h-4" />
          </div>
          <h3 className="text-2xl font-black text-slate-900">{totalStruk} struk</h3>
          <p className="text-[10px] text-slate-400 mt-1">
            {isAllOutlets ? 'Aktivitas penjualan seluruh cabang' : `Transaksi di ${selectedOutlet?.name}`}
          </p>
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
          <p className="text-[10px] text-slate-400 mt-1">
            {lowStockCount > 0 ? `${lowStockCount} bahan stok menipis` : 'Semua stok bahan aman'}
          </p>
        </div>
      </div>

      {/* Outlet Performance Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">
            {isAllOutlets ? 'Performa Penjualan per Outlet' : `Ringkasan Performa • ${selectedOutlet?.name}`}
          </h3>
          {isAllOutlets && (
            <span className="text-[11px] text-slate-400">Klik kartu outlet untuk memfilter dashboard</span>
          )}
        </div>
        <div className={`grid grid-cols-1 ${isAllOutlets ? 'md:grid-cols-3' : ''} gap-4`}>
          {displayedOutlets.map(o => {
            const outletTxs = transactions.filter(t => (t.outletId || (t as any).outlet_id) === o.id);
            const outletOmzet = outletTxs.reduce((sum, t) => sum + (Number(t.total) || 0), 0);
            return (
              <div
                key={o.id}
                onClick={() => isAllOutlets && setActiveOutletId(o.id)}
                className={`p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 transition ${
                  isAllOutlets ? 'cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-xs">{o.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700">{o.code}</span>
                </div>
                <p className="text-lg font-black text-indigo-600">{formatRupiah(outletOmzet)}</p>
                <p className="text-[11px] text-slate-500">{outletTxs.length} transaksi berhasil • {o.address}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Transactions (Filtered by Selected Outlet) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              {isAllOutlets ? 'Transaksi Terbaru (Semua Outlet)' : `Transaksi Terbaru • ${selectedOutlet?.name}`}
            </h3>
            <p className="text-xs text-slate-500">5 aktivitas kasir terakhir sesuai filter outlet</p>
          </div>
          <Link
            href="/riwayat"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Belum ada transaksi tercatat {isAllOutlets ? '' : `di ${selectedOutlet?.name}`}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                  <th className="py-2.5 px-4">ID TRANSAKSI</th>
                  <th className="py-2.5 px-4">WAKTU</th>
                  <th className="py-2.5 px-4">OUTLET</th>
                  <th className="py-2.5 px-4">KASIR</th>
                  <th className="py-2.5 px-4">METODE</th>
                  <th className="py-2.5 px-4 text-right">TOTAL</th>
                  <th className="py-2.5 px-4 text-center">STRUK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.slice(0, 5).map(tx => {
                  const outlet = outlets.find(o => o.id === (tx.outletId || (tx as any).outlet_id));
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800">{tx.id}</td>
                      <td className="py-3 px-4 text-slate-500">{formatDateTime(tx.timestamp)}</td>
                      <td className="py-3 px-4 font-semibold text-slate-700">{outlet?.name || 'Outlet 1'}</td>
                      <td className="py-3 px-4 text-slate-600">{tx.cashierName || (tx as any).cashier_name}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                          {tx.method}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-indigo-600">
                        {formatRupiah(tx.total)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => setActiveReceiptTx(tx)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-[11px] inline-flex items-center gap-1 transition"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Cetak</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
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
              <h4 className="font-bold text-slate-900 text-xs group-hover:text-indigo-600 transition">Stok Bahan Baku</h4>
              <p className="text-[11px] text-slate-400">Kelola stok bahan per outlet</p>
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
