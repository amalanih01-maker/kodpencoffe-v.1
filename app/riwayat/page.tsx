'use client';

import React, { useState, useEffect } from 'react';
import { Receipt, Search, RefreshCw, Printer } from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';

export default function RiwayatPage() {
  const {
    transactions,
    outlets,
    currentUser,
    activeOutletId,
    setActiveReceiptTx,
    syncLocalTransactionsToSupabase,
    isSyncing,
  } = useKodpen();

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const [selectedOutletFilter, setSelectedOutletFilter] =
    useState<string>(activeOutletId);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedOutletFilter(activeOutletId);
  }, [activeOutletId]);

  const filteredTransactions = transactions.filter(tx => {
    const txOutlet = tx.outletId || (tx as any).outlet_id || 'OUTLET_1';
    const matchesOutlet =
      selectedOutletFilter === 'ALL' || txOutlet === selectedOutletFilter;
    const q = searchQuery.toLowerCase();
    const customerName = (
      tx.customerName ||
      (tx as any).customer_name ||
      ''
    ).toLowerCase();
    const tableNumber = (
      tx.tableNumber ||
      (tx as any).table_number ||
      ''
    ).toLowerCase();
    const matchesSearch =
      tx.id.toLowerCase().includes(q) ||
      (tx.cashierName || (tx as any).cashier_name || '').toLowerCase().includes(q) ||
      customerName.includes(q) ||
      tableNumber.includes(q);
    return matchesOutlet && matchesSearch;
  });

  const totalOmzet = filteredTransactions.reduce(
    (sum, tx) => sum + (Number(tx.total) || 0),
    0
  );
  const totalStruk = filteredTransactions.length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
            Total Omzet
          </p>
          <h3 className="text-2xl font-black text-zinc-900 mt-1">
            {formatRupiah(totalOmzet)}
          </h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">Penjualan kotor tercatat</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
            Jumlah Transaksi
          </p>
          <h3 className="text-2xl font-black text-zinc-900 mt-1">
            {totalStruk} struk
          </h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Struk berhasil diselesaikan
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs flex flex-col justify-between sm:col-span-2 lg:col-span-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Sinkronisasi Cloud
            </p>
            <p className="text-xs text-zinc-600 mt-1 font-medium">
              Cadangkan seluruh transaksi kasir ke Supabase Database
            </p>
          </div>
          <button
            type="button"
            onClick={syncLocalTransactionsToSupabase}
            disabled={isSyncing}
            className="mt-3 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sinkronkan ke Supabase</span>
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-zinc-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="font-bold text-zinc-900 text-base">
              Riwayat Transaksi Lintas Outlet
            </h3>
            <p className="text-xs text-zinc-500">
              Semua transaksi kasir tersimpan dan tercatat realtime
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {isSuperadmin && (
              <select
                value={selectedOutletFilter}
                onChange={(e) => setSelectedOutletFilter(e.target.value)}
                className="text-xs font-semibold text-zinc-800 bg-white border border-zinc-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-emerald-600/20"
              >
                <option value="ALL">Semua Outlet</option>
                {outlets.map(o => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            )}

            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari ID, kasir, pelanggan, meja..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>
        </div>

        {/* Table Content */}
        {filteredTransactions.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 border border-zinc-200 text-zinc-500 flex items-center justify-center mb-4">
              <Receipt className="w-7 h-7" />
            </div>
            <h4 className="font-bold text-zinc-900 text-base mb-1">
              Belum Ada Riwayat Transaksi
            </h4>
            <p className="text-xs text-zinc-500 max-w-sm">
              Setiap struk penjualan dari kasir akan otomatis tercatat dan muncul di sini secara realtime.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                  <th className="py-3 px-5">ID TRANSAKSI</th>
                  <th className="py-3 px-5">WAKTU</th>
                  <th className="py-3 px-5">OUTLET</th>
                  <th className="py-3 px-5">PELANGGAN</th>
                  <th className="py-3 px-5">NO. MEJA</th>
                  <th className="py-3 px-5">KASIR</th>
                  <th className="py-3 px-5">METODE</th>
                  <th className="py-3 px-5 text-right">TOTAL</th>
                  <th className="py-3 px-5 text-center">STRUK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredTransactions.map(tx => {
                  const outlet = outlets.find(
                    o => o.id === (tx.outletId || (tx as any).outlet_id)
                  );
                  const custName = tx.customerName || (tx as any).customer_name;
                  const tblNum = tx.tableNumber || (tx as any).table_number;
                  return (
                    <tr key={tx.id} className="hover:bg-zinc-50/80 transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-zinc-900">
                        {tx.id}
                      </td>
                      <td className="py-3.5 px-5 text-zinc-500">
                        {formatDateTime(tx.timestamp || '')}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-zinc-800">
                        {outlet?.name || 'Outlet 1'}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-zinc-900">
                        {custName || '-'}
                      </td>
                      <td className="py-3.5 px-5">
                        {tblNum ? (
                          <span className="px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-[11px] font-semibold text-zinc-800">
                            Meja {tblNum}
                          </span>
                        ) : (
                          <span className="text-zinc-400">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-zinc-600">
                        {tx.cashierName || (tx as any).cashier_name}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 text-[11px] font-semibold">
                          {tx.method}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold text-zinc-900">
                        {formatRupiah(tx.total)}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <button
                          type="button"
                          onClick={() => setActiveReceiptTx(tx)}
                          className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-emerald-600 text-zinc-700 hover:text-white border border-zinc-200 font-semibold text-[11px] inline-flex items-center gap-1 transition"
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
    </div>
  );
}
