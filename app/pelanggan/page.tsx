'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserCheck,
  Search,
  Plus,
  Pencil,
  Trash2,
  Gift,
  Coffee,
  X,
  Check,
  RefreshCw,
  ShoppingBag,
  Phone,
  Users,
} from 'lucide-react';
import { useKodpen, formatDateTime } from '@/lib/KodpenContext';
import { Customer } from '@/lib/types';

export default function PelangganPage() {
  const router = useRouter();
  const {
    customers,
    handleSaveCustomer,
    handleDeleteCustomer,
    handleSyncCustomersFromHistory,
    setCustomerName,
    showToast,
  } = useKodpen();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'ALL' | 'READY'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<{
    id?: string;
    name: string;
    phone: string;
    purchaseCount: number;
  }>({
    name: '',
    phone: '',
    purchaseCount: 0,
  });

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return customers
      .filter(c => {
        const matchesSearch =
          !q ||
          c.name.toLowerCase().includes(q) ||
          (c.phone || '').toLowerCase().includes(q);
        const matchesFilter = filterMode === 'ALL' || c.purchaseCount >= 9;
        return matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        const aReady = a.purchaseCount >= 9 ? 1 : 0;
        const bReady = b.purchaseCount >= 9 ? 1 : 0;
        if (aReady !== bReady) return bReady - aReady;
        return b.purchaseCount - a.purchaseCount;
      });
  }, [customers, searchQuery, filterMode]);

  const readyCount = useMemo(
    () => customers.filter(c => c.purchaseCount >= 9).length,
    [customers]
  );

  const totalRewardsRedeemed = useMemo(
    () => customers.reduce((sum, c) => sum + (c.rewardsRedeemed || 0), 0),
    [customers]
  );

  const handleOpenAdd = () => {
    setFormData({ name: '', phone: '', purchaseCount: 0 });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cust: Customer) => {
    setFormData({
      id: cust.id,
      name: cust.name,
      phone: cust.phone || '',
      purchaseCount: cust.purchaseCount || 0,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Nama pelanggan wajib diisi!', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      await handleSaveCustomer(formData);
      setIsModalOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOrderAsCustomer = (name: string) => {
    setCustomerName(name);
    router.push('/transaksi');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Info & Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Total Pelanggan
            </p>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <h3 className="text-2xl font-black text-zinc-900 mt-1">
            {customers.length} orang
          </h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Otomatis bertambah saat checkout
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Siap Gratis Americano
            </p>
            <Gift className="w-4 h-4 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-black text-emerald-700 mt-1">
            {readyCount} pelanggan
          </h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Sudah beli 9x → ke-10 gratis Americano
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Gratis Diberikan
            </p>
            <Coffee className="w-4 h-4 text-zinc-500" />
          </div>
          <h3 className="text-2xl font-black text-zinc-900 mt-1">
            {totalRewardsRedeemed} cup
          </h3>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Total Kopi Americano reward ke-10
          </p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b border-zinc-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
          <div>
            <h3 className="font-bold text-zinc-900 text-base flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600" />
              <span>Daftar Pelanggan & Loyalty (9x Beli Gratis Americano)</span>
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Setiap transaksi dengan nama pelanggan tercatat otomatis. Pada pembelian ke-10, kasir otomatis mendapat 1 Kopi Americano gratis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <button
              type="button"
              onClick={handleSyncCustomersFromHistory}
              className="px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tarik dari Riwayat</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Pelanggan</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="px-4 sm:px-5 py-3 bg-zinc-50/70 border-b border-zinc-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Cari nama pelanggan atau no. HP..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterMode('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                filterMode === 'ALL'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              Semua ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('READY')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1 ${
                filterMode === 'READY'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-100'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Gratis Siap ({readyCount})</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                <th className="py-3 px-4">NAMA PELANGGAN</th>
                <th className="py-3 px-4">PROGRESS LOYALTY (9X BELI)</th>
                <th className="py-3 px-4 text-center">TOTAL BELI</th>
                <th className="py-3 px-4 text-center">GRATIS DIKLAIM</th>
                <th className="py-3 px-4">TERAKHIR BELI</th>
                <th className="py-3 px-4 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400">
                    {customers.length === 0
                      ? 'Belum ada pelanggan terdaftar. Tambah manual atau selesaikan transaksi kasir dengan mengisi Nama Pelanggan.'
                      : 'Pelanggan tidak ditemukan.'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(cust => {
                  const isReady = cust.purchaseCount >= 9;
                  const progressPct = Math.min(100, Math.round((cust.purchaseCount / 9) * 100));
                  return (
                    <tr key={cust.id} className="hover:bg-zinc-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isReady
                                ? 'bg-emerald-600 text-white'
                                : 'bg-zinc-100 border border-zinc-200 text-zinc-700'
                            }`}
                          >
                            {cust.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-zinc-900">{cust.name}</p>
                            {cust.phone && (
                              <p className="text-[11px] text-zinc-500 flex items-center gap-1">
                                <Phone className="w-3 h-3" /> {cust.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 min-w-[210px]">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-bold text-[11px] ${
                                isReady ? 'text-emerald-700' : 'text-zinc-700'
                              }`}
                            >
                              {cust.purchaseCount} / 9 pembelian
                            </span>
                            {isReady ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                <Gift className="w-3 h-3" /> Ke-10 Gratis Americano!
                              </span>
                            ) : (
                              <span className="text-[10px] text-zinc-400">
                                Kurang {9 - cust.purchaseCount}x lagi
                              </span>
                            )}
                          </div>
                          <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isReady ? 'bg-emerald-600' : 'bg-emerald-500/80'
                              }`}
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold text-zinc-800">
                        {cust.totalTransactions || cust.purchaseCount}x
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-700 font-semibold text-[11px]">
                          {cust.rewardsRedeemed || 0}x
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-zinc-500">
                        {cust.lastPurchaseAt ? formatDateTime(cust.lastPurchaseAt) : '-'}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOrderAsCustomer(cust.name)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] inline-flex items-center gap-1 transition"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Pesan</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(cust)}
                            className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200 transition"
                            title="Edit Pelanggan"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomer(cust.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition"
                            title="Hapus Pelanggan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Pelanggan */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 shadow-xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="font-bold text-zinc-900 text-base">
                {formData.id ? 'Edit Data Pelanggan' : 'Tambah Pelanggan Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-800 mb-1">
                  Nama Pelanggan *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Contoh: Budi / Andi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-800 mb-1">
                  No. HP / WhatsApp (Opsional)
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Contoh: 08123456789"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-800 mb-1">
                  Jumlah Pembelian Saat Ini (Progress Stamp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={formData.purchaseCount}
                  onChange={e =>
                    setFormData({
                      ...formData,
                      purchaseCount: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
                <p className="text-[11px] text-zinc-500 mt-1">
                  Jika bernilai <strong>9</strong> atau lebih, transaksi berikutnya otomatis mendapat 1 Kopi Americano gratis.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSaving ? 'Menyimpan...' : 'Simpan Pelanggan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
