'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Calendar,
  Receipt,
  Package,
  Image as ImageIcon,
  X,
  Trash2,
  Printer,
  ShieldCheck,
  ArrowRight,
  Store,
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';

type PeriodMode = 'day' | 'week' | 'month';

function toLocalDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toLocalMonthInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function getPeriodRange(
  mode: PeriodMode,
  selectedDate: string,
  selectedMonth: string
): { start: Date; end: Date; label: string } {
  if (mode === 'day') {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const start = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
    const end = new Date(y, (m || 1) - 1, d || 1, 23, 59, 59, 999);
    const label = start.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return { start, end, label };
  }

  if (mode === 'week') {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const base = new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
    const dayOfWeek = base.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const start = new Date(base);
    start.setDate(base.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    const fmt = (dt: Date) =>
      dt.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    return { start, end, label: `${fmt(start)} – ${fmt(end)}` };
  }

  const [y, m] = selectedMonth.split('-').map(Number);
  const start = new Date(y, (m || 1) - 1, 1, 0, 0, 0, 0);
  const end = new Date(y, m || 1, 0, 23, 59, 59, 999);
  const label = start.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
  return { start, end, label };
}

export default function KeuanganPage() {
  const {
    currentUser,
    outlets,
    activeOutletId,
    setActiveOutletId,
    transactions,
    ingredientExpenses,
    handleDeleteIngredientExpense,
    fetchExpenseReceiptImage,
    setActiveReceiptTx,
  } = useKodpen();

  const [loadingReceiptId, setLoadingReceiptId] = useState<string | null>(null);

  const handleOpenReceiptPhoto = async (exp: any) => {
    if (exp.receiptImage) {
      setPreviewImage({
        src: exp.receiptImage,
        title: `Struk Pembelian • ${exp.ingredientName}`,
        subtitle: `${formatDateTime(exp.timestamp)} • ${formatRupiah(exp.amount)}`,
      });
      return;
    }
    setLoadingReceiptId(exp.id);
    try {
      const src = await fetchExpenseReceiptImage(exp.id);
      if (src) {
        setPreviewImage({
          src,
          title: `Struk Pembelian • ${exp.ingredientName}`,
          subtitle: `${formatDateTime(exp.timestamp)} • ${formatRupiah(exp.amount)}`,
        });
      }
    } finally {
      setLoadingReceiptId(null);
    }
  };

  const now = new Date();
  const [periodMode, setPeriodMode] = useState<PeriodMode>('day');
  const [selectedDate, setSelectedDate] = useState<string>(toLocalDateInput(now));
  const [selectedMonth, setSelectedMonth] = useState<string>(toLocalMonthInput(now));
  const [activeTab, setActiveTab] = useState<'all' | 'income' | 'expense'>('all');
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    title: string;
    subtitle: string;
  } | null>(null);

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';

  const { start, end, label: periodLabel } = useMemo(
    () => getPeriodRange(periodMode, selectedDate, selectedMonth),
    [periodMode, selectedDate, selectedMonth]
  );

  const isAllOutlets = activeOutletId === 'ALL';
  const selectedOutlet = outlets.find(o => o.id === activeOutletId);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const txOutlet = tx.outletId || (tx as any).outlet_id || 'OUTLET_1';
      if (!isAllOutlets && txOutlet !== activeOutletId) return false;
      const dt = new Date(tx.timestamp || tx.created_at || '');
      if (Number.isNaN(dt.getTime())) return false;
      return dt >= start && dt <= end;
    });
  }, [transactions, isAllOutlets, activeOutletId, start, end]);

  const filteredExpenses = useMemo(() => {
    return ingredientExpenses.filter(exp => {
      const expOutlet = exp.outletId || 'OUTLET_1';
      if (!isAllOutlets && expOutlet !== activeOutletId) return false;
      const dt = new Date(exp.timestamp || '');
      if (Number.isNaN(dt.getTime())) return false;
      return dt >= start && dt <= end;
    });
  }, [ingredientExpenses, isAllOutlets, activeOutletId, start, end]);

  if (!isSuperadmin) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-zinc-200 text-center max-w-md mx-auto my-12 shadow-sm">
        <ShieldCheck className="w-16 h-16 text-rose-500 mx-auto mb-4 opacity-80" />
        <h2 className="text-xl font-bold text-zinc-900 mb-2">Akses Terbatas</h2>
        <p className="text-zinc-500 text-xs mb-6">
          Halaman Dashboard Keuangan hanya dapat diakses oleh akun Superadmin / Owner.
        </p>
        <Link
          href="/transaksi"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs inline-flex items-center gap-2"
        >
          Ke Mode Kasir <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const totalPemasukan = filteredTransactions.reduce(
    (sum, tx) => sum + (Number(tx.total) || 0),
    0
  );
  const totalTunai = filteredTransactions
    .filter(tx => (tx.method || 'Tunai') === 'Tunai')
    .reduce((sum, tx) => sum + (Number(tx.total) || 0), 0);
  const totalQris = filteredTransactions
    .filter(tx => tx.method === 'QRIS')
    .reduce((sum, tx) => sum + (Number(tx.total) || 0), 0);

  const totalPengeluaran = filteredExpenses.reduce(
    (sum, exp) => sum + (Number(exp.amount) || 0),
    0
  );
  const labaBersih = totalPemasukan - totalPengeluaran;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Page Header & Period Filter */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Wallet className="w-5 h-5 text-zinc-900" />
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
              Dashboard Keuangan
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
              {isAllOutlets ? `Semua Outlet (${outlets.length})` : selectedOutlet?.name}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Periode aktif: <strong className="text-zinc-800">{periodLabel}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Tabs: Per Hari, Per Minggu, Per Bulan */}
          <div className="inline-flex bg-zinc-100 p-1 rounded-xl border border-zinc-200">
            {[
              { id: 'day', label: 'Per Hari' },
              { id: 'week', label: 'Per Minggu' },
              { id: 'month', label: 'Per Bulan' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPeriodMode(tab.id as PeriodMode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  periodMode === tab.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Date / Month Picker */}
          <div className="flex items-center gap-2 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
            {periodMode === 'month' ? (
              <input
                type="month"
                value={selectedMonth}
                onChange={e => setSelectedMonth(e.target.value)}
                className="text-xs font-semibold text-zinc-900 bg-transparent focus:outline-none"
              />
            ) : (
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                className="text-xs font-semibold text-zinc-900 bg-transparent focus:outline-none"
              />
            )}
          </div>

          {!isAllOutlets && (
            <button
              type="button"
              onClick={() => setActiveOutletId('ALL')}
              className="px-3 py-2 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Store className="w-3.5 h-3.5" />
              <span>Semua Outlet</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pemasukan Kasir */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Pemasukan Kasir
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <h3 className="text-2xl font-black text-zinc-900">
            {formatRupiah(totalPemasukan)}
          </h3>
          <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-100">
            <span>{filteredTransactions.length} struk penjualan</span>
            <span>
              Tunai {formatRupiah(totalTunai)} • QRIS {formatRupiah(totalQris)}
            </span>
          </div>
        </div>

        {/* Pengeluaran Tambah Bahan */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Pengeluaran Bahan Baku
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <h3 className="text-2xl font-black text-rose-600">
            {formatRupiah(totalPengeluaran)}
          </h3>
          <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-100">
            <span>{filteredExpenses.length} pembelian bahan tercatat</span>
            <Link
              href="/kelola_shop"
              className="font-semibold text-zinc-900 hover:underline"
            >
              + Tambah Bahan
            </Link>
          </div>
        </div>

        {/* Laba / Selisih Bersih */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Laba Bersih (Selisih)
            </span>
            <span className="w-8 h-8 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-800 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <h3
            className={`text-2xl font-black ${
              labaBersih >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {labaBersih >= 0 ? formatRupiah(labaBersih) : `-${formatRupiah(Math.abs(labaBersih))}`}
          </h3>
          <p className="text-[11px] text-zinc-500 pt-1 border-t border-zinc-100">
            Pemasukan kasir dikurangi pengeluaran pembelian bahan
          </p>
        </div>
      </div>

      {/* Filter View Tabs */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: 'Semua Arus Kas' },
          { id: 'expense', label: `Pengeluaran Bahan (${filteredExpenses.length})` },
          { id: 'income', label: `Pemasukan Kasir (${filteredTransactions.length})` },
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
              activeTab === t.id
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Pengeluaran Tambah Bahan Table */}
      {(activeTab === 'all' || activeTab === 'expense') && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-zinc-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-zinc-900 text-sm flex items-center gap-2">
                <Package className="w-4 h-4 text-rose-600" />
                <span>Pengeluaran Pembelian / Tambah Bahan Baku</span>
              </h3>
              <p className="text-xs text-zinc-500">
                Otomatis tercatat setiap menambah bahan baru atau restock dengan harga pembelian
              </p>
            </div>
            <span className="text-xs font-bold text-rose-600">
              Total: {formatRupiah(totalPengeluaran)}
            </span>
          </div>

          {filteredExpenses.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-400">
              Belum ada pengeluaran pembelian bahan pada periode ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                    <th className="py-3 px-4">WAKTU</th>
                    <th className="py-3 px-4">OUTLET</th>
                    <th className="py-3 px-4">BAHAN & JUMLAH</th>
                    <th className="py-3 px-4">CATATAN / OLEH</th>
                    <th className="py-3 px-4 text-center">FOTO STRUK</th>
                    <th className="py-3 px-4 text-right">PENGELUARAN</th>
                    <th className="py-3 px-4 text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredExpenses.map(exp => {
                    const outlet = outlets.find(o => o.id === exp.outletId);
                    return (
                      <tr key={exp.id} className="hover:bg-zinc-50/80 transition">
                        <td className="py-3 px-4 text-zinc-500 whitespace-nowrap">
                          {formatDateTime(exp.timestamp)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-zinc-800">
                          {outlet?.name || 'Outlet 1'}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-zinc-900">{exp.ingredientName}</p>
                          <p className="text-[11px] text-zinc-500">{exp.qtyNote}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-zinc-700">{exp.note || '-'}</p>
                          <p className="text-[10px] text-zinc-400">{exp.createdBy}</p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {exp.receiptImage || exp.hasReceipt ? (
                            <button
                              type="button"
                              disabled={loadingReceiptId === exp.id}
                              onClick={() => handleOpenReceiptPhoto(exp)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-emerald-600 text-zinc-700 hover:text-white border border-zinc-200 text-[11px] font-semibold transition disabled:opacity-50"
                            >
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>{loadingReceiptId === exp.id ? 'Memuat...' : 'Lihat Struk'}</span>
                            </button>
                          ) : (
                            <span className="text-zinc-400 text-[11px]">Tidak ada foto</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-rose-600 whitespace-nowrap">
                          -{formatRupiah(exp.amount)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            title="Hapus catatan pengeluaran"
                            onClick={() => handleDeleteIngredientExpense(exp.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      )}

      {/* Pemasukan Kasir Table */}
      {(activeTab === 'all' || activeTab === 'income') && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-zinc-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-zinc-900 text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-600" />
                <span>Pemasukan dari Transaksi Kasir</span>
              </h3>
              <p className="text-xs text-zinc-500">
                Daftar penjualan kasir pada periode terpilih
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-700">
              Total: {formatRupiah(totalPemasukan)}
            </span>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-400">
              Belum ada pemasukan kasir pada periode ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                    <th className="py-3 px-4">ID TRANSAKSI</th>
                    <th className="py-3 px-4">WAKTU</th>
                    <th className="py-3 px-4">OUTLET</th>
                    <th className="py-3 px-4">PELANGGAN / MEJA</th>
                    <th className="py-3 px-4">METODE</th>
                    <th className="py-3 px-4 text-right">PEMASUKAN</th>
                    <th className="py-3 px-4 text-center">STRUK</th>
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
                        <td className="py-3 px-4 font-mono font-bold text-zinc-900">
                          {tx.id}
                        </td>
                        <td className="py-3 px-4 text-zinc-500">
                          {formatDateTime(tx.timestamp || '')}
                        </td>
                        <td className="py-3 px-4 font-semibold text-zinc-800">
                          {outlet?.name || 'Outlet 1'}
                        </td>
                        <td className="py-3 px-4">
                          {custName || tblNum ? (
                            <span>
                              <strong className="text-zinc-900">
                                {custName || 'Pelanggan'}
                              </strong>
                              {tblNum ? ` • Meja ${tblNum}` : ''}
                            </span>
                          ) : (
                            <span className="text-zinc-400">-</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-700 text-[11px] font-semibold">
                            {tx.method}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-emerald-700">
                          +{formatRupiah(tx.total)}
                        </td>
                        <td className="py-3 px-4 text-center">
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
      )}

      {/* Modal Preview Foto Struk Pembelian */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-zinc-200 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-sm">
                  {previewImage.title}
                </h3>
                <p className="text-[11px] text-zinc-500">{previewImage.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-2 flex items-center justify-center max-h-[70vh] overflow-auto">
              <img
                src={previewImage.src}
                alt={previewImage.title}
                className="max-w-full max-h-[65vh] rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
