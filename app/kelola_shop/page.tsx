'use client';

import React, { useState } from 'react';
import { 
  FlaskConical, 
  Plus, 
  Trash2, 
  X, 
  Check,
  Search,
  Pencil
} from 'lucide-react';
import { useKodpen, formatDateTime } from '@/lib/KodpenContext';

const OUTLET_HEADER_STYLES = [
  'bg-[#D4AF37]/15 text-[#F3E5AB]',
  'bg-[#D4AF37]/10 text-[#D4AF37]',
  'bg-[#D4AF37]/15 text-amber-300'
];

const DEFAULT_CATEGORIES = [
  'Kopi',
  'Susu & Dairy',
  'Pemanis & Sirup',
  'Bubuk & Perasa',
  'Kemasan'
];

const formatNumberID = (num: number): string => {
  return new Intl.NumberFormat('id-ID').format(num || 0);
};

export default function KelolaShopPage() {
  const { 
    ingredients, 
    ingredientStocks, 
    ingredientLogs, 
    outlets, 
    currentUser,
    activeOutletId, 
    handleAdjustIngredientStock, 
    handleSetIngredientStock,
    handleSaveIngredientDef, 
    handleDeleteIngredientDef,
    showToast
  } = useKodpen();

  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [ingStockModal, setIngStockModal] = useState<{
    mode: 'restock' | 'edit';
    outletId: string;
    outletName: string;
    ingredientId: string;
    ingredientName: string;
    unit: string;
    currentStock: number;
    amount: number;
    note: string;
  } | null>(null);

  const [isModalIngOpen, setIsModalIngOpen] = useState(false);
  const [newIngData, setNewIngData] = useState<any>({
    name: '',
    category: 'Kopi',
    unit: 'gram',
    minStock: 500,
    initO1: 5000,
    initO2: 3000,
    initO3: 3000
  });

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const kasirOutletId = currentUser?.outlet_id || (activeOutletId === 'ALL' ? (outlets[0]?.id || 'OUTLET_1') : activeOutletId);
  const isAllOutlets = isSuperadmin && activeOutletId === 'ALL';

  const displayedOutlets = isAllOutlets
    ? outlets
    : outlets.filter(o => o.id === (isSuperadmin ? activeOutletId : kasirOutletId));

  const filteredLogs = isAllOutlets
    ? ingredientLogs
    : ingredientLogs.filter(log => log.outletId === (isSuperadmin ? activeOutletId : kasirOutletId));

  const kasirOutlet = outlets.find(o => o.id === kasirOutletId);

  const allCategories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...ingredients.map(i => i.category).filter(Boolean)])
  );

  const filteredIngredients = ingredients.filter(ing => {
    const matchesCat = categoryFilter === 'Semua' || ing.category === categoryFilter;
    const matchesSearch =
      ing.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ing.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleOpenAddIng = () => {
    setNewIngData({
      name: '',
      category: 'Kopi',
      unit: 'gram',
      minStock: 500,
      initO1: 5000,
      initO2: 3000,
      initO3: 3000
    });
    setIsModalIngOpen(true);
  };

  const handleOpenEditIng = (ing: any) => {
    setNewIngData({
      id: ing.id,
      name: ing.name,
      category: ing.category,
      unit: ing.unit,
      minStock: ing.min_stock ?? ing.minStock ?? 0
    });
    setIsModalIngOpen(true);
  };

  const handleSaveIng = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIngData.name.trim()) {
      showToast('Nama bahan baku wajib diisi!', 'warning');
      return;
    }
    await handleSaveIngredientDef(newIngData);
    setIsModalIngOpen(false);
  };

  const handleConfirmIngStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingStockModal) return;

    if (ingStockModal.mode === 'restock') {
      const addAmount = Number(ingStockModal.amount) || 0;
      if (addAmount <= 0) {
        showToast('Jumlah penambahan stok harus lebih dari 0!', 'warning');
        return;
      }
      await handleAdjustIngredientStock(
        ingStockModal.outletId,
        ingStockModal.ingredientId,
        addAmount,
        'Restock Masuk (+)',
        ingStockModal.note || 'Restock Bahan Baku'
      );
    } else if (isSuperadmin) {
      await handleSetIngredientStock(
        ingStockModal.outletId,
        ingStockModal.ingredientId,
        Number(ingStockModal.amount) || 0,
        ingStockModal.note || 'Koreksi Stok Bahan Baku'
      );
    }
    setIngStockModal(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* MAIN RAW MATERIALS CARD (BLACK & GOLD) */}
      <div className="bg-[#0B0C0E] rounded-2xl border border-[#D4AF37]/20 overflow-hidden">
        {/* Card Header */}
        <div className="p-4 sm:p-5 border-b border-[#D4AF37]/15 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-[#F3E5AB] text-base">
                Manajemen Stok Bahan Baku (Raw Materials)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider">
                {isSuperadmin ? 'SUPERADMIN' : `KASIR • ${kasirOutlet?.name || 'OUTLET'} (TAMBAH STOK SAJA)`}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              {isSuperadmin
                ? 'Kelola stok Espresso Beans, KSM, Creamer, Susu UHT, dan bahan baku lainnya per outlet'
                : `Tambahkan stok bahan baku masuk (+) untuk ${kasirOutlet?.name || 'outlet Anda'}. Pengurangan stok dilakukan otomatis saat penjualan.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs font-semibold text-[#F3E5AB] bg-[#141519] border border-[#D4AF37]/30 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] cursor-pointer"
            >
              <option value="Semua">Semua Kategori Bahan</option>
              {allCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-52">
              <Search className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bahan baku..."
                className="w-full pl-10 pr-3.5 py-2 text-xs rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition"
              />
            </div>

            {isSuperadmin && (
              <button
                type="button"
                onClick={handleOpenAddIng}
                className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-extrabold shadow-sm transition flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Bahan Baru</span>
              </button>
            )}
          </div>
        </div>

        {/* Table / Empty State */}
        {filteredIngredients.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center mb-4">
              <FlaskConical className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-[#F3E5AB] text-base mb-1">
              {ingredients.length === 0 ? 'Belum Ada Bahan Baku' : 'Bahan Baku Tidak Ditemukan'}
            </h4>
            <p className="text-xs text-zinc-400 max-w-sm mb-5">
              {ingredients.length === 0
                ? 'Daftar bahan baku masih kosong. Superadmin dapat menambahkan master bahan baku.'
                : 'Tidak ada bahan baku yang cocok dengan kategori atau pencarian Anda.'}
            </p>
            {ingredients.length === 0 && isSuperadmin && (
              <button
                type="button"
                onClick={handleOpenAddIng}
                className="px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-extrabold shadow-sm transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Tambah Bahan Baku Sekarang
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#D4AF37]/20 text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
                  <th className="py-3.5 px-5 bg-[#07080A]">NAMA BAHAN BAKU</th>
                  <th className="py-3.5 px-4 bg-[#07080A]">KATEGORI & SATUAN</th>
                  {displayedOutlets.map((o) => {
                    const idx = outlets.findIndex(orig => orig.id === o.id);
                    return (
                      <th
                        key={o.id}
                        className={`py-3.5 px-4 text-center ${OUTLET_HEADER_STYLES[(idx >= 0 ? idx : 0) % OUTLET_HEADER_STYLES.length]}`}
                      >
                        {o.name.replace('Cabang ', '').toUpperCase()}
                      </th>
                    );
                  })}
                  {isSuperadmin && (
                    <>
                      <th className="py-3.5 px-4 text-center bg-[#07080A]">
                        {isAllOutlets ? 'TOTAL SEMUA' : 'TOTAL OUTLET'}
                      </th>
                      <th className="py-3.5 px-5 text-right bg-[#07080A]">KELOLA BAHAN</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4AF37]/10">
                {filteredIngredients.map(ing => {
                  const minAlert = ing.min_stock ?? ing.minStock ?? 0;
                  const totalStock = displayedOutlets.reduce(
                    (sum, o) => sum + (ingredientStocks[o.id]?.[ing.id] ?? 0),
                    0
                  );

                  return (
                    <tr key={ing.id} className="hover:bg-[#D4AF37]/5 transition">
                      <td className="py-4 px-5">
                        <p className="font-bold text-zinc-100 text-xs">{ing.name}</p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          Min. Alert: {formatNumberID(minAlert)} {ing.unit}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-md bg-[#141519] border border-[#D4AF37]/20 text-zinc-200 text-[11px] font-medium">
                            {ing.category}
                          </span>
                          <span className="text-[#D4AF37] font-semibold text-[11px]">
                            ({ing.unit})
                          </span>
                        </div>
                      </td>

                      {displayedOutlets.map(o => {
                        const val = ingredientStocks[o.id]?.[ing.id] ?? 0;
                        const isLow = val <= minAlert;
                        const canAdd = isSuperadmin || o.id === kasirOutletId;

                        return (
                          <td key={o.id} className="py-4 px-4 text-center">
                            <div className="inline-flex flex-col items-center">
                              <div
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                                  isLow
                                    ? 'border-amber-500/70 bg-amber-950/40'
                                    : 'border-[#D4AF37]/25 bg-[#121318]'
                                }`}
                              >
                                <span
                                  className={`font-bold min-w-[26px] text-center ${
                                    isLow ? 'text-amber-300' : 'text-[#F3E5AB]'
                                  }`}
                                >
                                  {formatNumberID(val)}
                                </span>
                                {canAdd && (
                                  <button
                                    type="button"
                                    title={`Tambah Stok (${o.name})`}
                                    onClick={() =>
                                      setIngStockModal({
                                        mode: 'restock',
                                        outletId: o.id,
                                        outletName: o.name,
                                        ingredientId: ing.id,
                                        ingredientName: ing.name,
                                        unit: ing.unit,
                                        currentStock: val,
                                        amount: ing.unit === 'kaleng' || ing.unit === 'pcs' ? 10 : 1000,
                                        note: isSuperadmin ? 'Restock Bahan Baku Masuk' : `Restock Kasir (${currentUser?.name})`
                                      })
                                    }
                                    className="w-5 h-5 rounded-full bg-[#D4AF37]/20 hover:bg-[#D4AF37] text-[#F3E5AB] hover:text-[#050505] flex items-center justify-center transition"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                )}
                                {isSuperadmin && (
                                  <button
                                    type="button"
                                    title={`Koreksi Stok (${o.name})`}
                                    onClick={() =>
                                      setIngStockModal({
                                        mode: 'edit',
                                        outletId: o.id,
                                        outletName: o.name,
                                        ingredientId: ing.id,
                                        ingredientName: ing.name,
                                        unit: ing.unit,
                                        currentStock: val,
                                        amount: val,
                                        note: 'Koreksi Stok Opname'
                                      })
                                    }
                                    className="w-5 h-5 rounded-full hover:bg-[#D4AF37]/20 text-zinc-400 hover:text-[#F3E5AB] flex items-center justify-center transition"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              {isLow && (
                                <span className="text-[10px] font-bold text-amber-400 mt-1">
                                  Menipis
                                </span>
                              )}
                            </div>
                          </td>
                        );
                      })}

                      {isSuperadmin && (
                        <>
                          <td className="py-4 px-4 text-center whitespace-nowrap">
                            <span className="font-extrabold text-[#D4AF37] text-xs">
                              {formatNumberID(totalStock)}
                            </span>{' '}
                            <span className="text-zinc-400 text-[11px] font-medium">{ing.unit}</span>
                          </td>

                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEditIng(ing)}
                                className="px-3 py-1.5 rounded-xl bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/25 text-[#F3E5AB] font-semibold text-[11px] transition"
                              >
                                Edit Info
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteIngredientDef(ing.id)}
                                title="Hapus Bahan Baku"
                                className="p-1.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* RIWAYAT MUTASI STOK BAHAN BAKU */}
      <div className="bg-[#0B0C0E] rounded-2xl border border-[#D4AF37]/20 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#D4AF37]/15">
          <h4 className="font-bold text-[#F3E5AB] text-sm">Riwayat Mutasi Stok Bahan Baku</h4>
          <p className="text-xs text-zinc-400">Log otomatis pengurangan dari penjualan POS dan penambahan restock</p>
        </div>
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs">
            Belum ada log mutasi bahan baku.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-72">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#07080A] text-[11px] font-bold uppercase text-[#D4AF37] border-b border-[#D4AF37]/20">
                  <th className="py-2.5 px-4">WAKTU</th>
                  <th className="py-2.5 px-4">OUTLET</th>
                  <th className="py-2.5 px-4">BAHAN BAKU</th>
                  <th className="py-2.5 px-4">JENIS</th>
                  <th className="py-2.5 px-4">PERUBAHAN</th>
                  <th className="py-2.5 px-4">CATATAN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4AF37]/10">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-[#D4AF37]/5">
                    <td className="py-2.5 px-4 text-zinc-400">{formatDateTime(log.timestamp)}</td>
                    <td className="py-2.5 px-4 font-semibold text-zinc-200">{outlets.find(o => o.id === log.outletId)?.name || 'Outlet 1'}</td>
                    <td className="py-2.5 px-4 font-bold text-[#F3E5AB]">{log.ingredientName}</td>
                    <td className="py-2.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.type.includes('+') ? 'bg-[#D4AF37]/20 text-[#F3E5AB]' : 'bg-rose-950/60 text-rose-300'
                      }`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-bold font-mono text-[#D4AF37]">{log.delta}</td>
                    <td className="py-2.5 px-4 text-zinc-400">{log.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL RESTOCK (+) / KOREKSI (PENCIL - SUPERADMIN ONLY) */}
      {ingStockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0D0E12] rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#D4AF37]/30">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
              <div>
                <h3 className="font-bold text-[#F3E5AB] text-base">
                  {ingStockModal.mode === 'restock' ? 'Tambah Stok Bahan (+)' : 'Koreksi Stok Bahan'}
                </h3>
                <p className="text-[11px] text-zinc-400">
                  {ingStockModal.ingredientName} • <strong className="text-[#D4AF37]">{ingStockModal.outletName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIngStockModal(null)}
                className="p-1 rounded-lg text-zinc-400 hover:bg-[#D4AF37]/10 hover:text-[#F3E5AB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmIngStock} className="mt-4 space-y-4">
              <div className="p-3 rounded-xl bg-[#07080A] border border-[#D4AF37]/20 flex items-center justify-between text-xs">
                <span className="text-zinc-400 font-medium">Stok Saat Ini:</span>
                <span className="font-extrabold text-[#F3E5AB]">
                  {formatNumberID(ingStockModal.currentStock)} {ingStockModal.unit}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F3E5AB] mb-1">
                  {ingStockModal.mode === 'restock'
                    ? `Jumlah Tambahan (${ingStockModal.unit}):`
                    : `Set Stok Baru (${ingStockModal.unit}):`}
                </label>
                <input
                  type="number"
                  min={ingStockModal.mode === 'restock' ? 1 : 0}
                  value={ingStockModal.amount}
                  onChange={(e) => setIngStockModal({ ...ingStockModal, amount: Number(e.target.value) || 0 })}
                  className="w-full text-sm font-bold px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/30 text-[#F3E5AB] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  required
                />
              </div>

              {ingStockModal.mode === 'restock' && (
                <div className="flex flex-wrap gap-1.5">
                  {(ingStockModal.unit === 'kaleng' || ingStockModal.unit === 'pcs'
                    ? [5, 10, 24, 50]
                    : [500, 1000, 2500, 5000]
                  ).map(q => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setIngStockModal({ ...ingStockModal, amount: q })}
                      className="px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37] text-[#F3E5AB] hover:text-[#050505] border border-[#D4AF37]/30 font-bold text-[11px] transition"
                    >
                      +{formatNumberID(q)}
                    </button>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Catatan:</label>
                <input
                  type="text"
                  value={ingStockModal.note}
                  onChange={(e) => setIngStockModal({ ...ingStockModal, note: e.target.value })}
                  placeholder="Contoh: Kiriman Supplier"
                  className="w-full text-xs px-3.5 py-2 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIngStockModal(null)}
                  className="px-4 py-2 rounded-xl bg-[#141519] border border-zinc-700 text-zinc-200 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-extrabold shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Tambah Stok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT INFO BAHAN BAKU (SUPERADMIN ONLY) */}
      {isSuperadmin && isModalIngOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0D0E12] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#D4AF37]/30 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
              <h3 className="font-bold text-[#F3E5AB] text-base">
                {newIngData.id ? 'Edit Info Bahan Baku' : 'Tambah Bahan Baku Baru'}
              </h3>
              <button onClick={() => setIsModalIngOpen(false)} className="p-1 rounded-lg text-zinc-400 hover:text-[#F3E5AB]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveIng} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Nama Bahan Baku:</label>
                <input
                  type="text"
                  value={newIngData.name}
                  onChange={(e) => setNewIngData({ ...newIngData, name: e.target.value })}
                  placeholder="Contoh: Espresso Beans (House Blend)"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Kategori:</label>
                  <select
                    value={newIngData.category}
                    onChange={(e) => setNewIngData({ ...newIngData, category: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100"
                  >
                    <option value="Kopi">Kopi</option>
                    <option value="Susu & Dairy">Susu & Dairy</option>
                    <option value="Pemanis & Sirup">Pemanis & Sirup</option>
                    <option value="Bubuk & Perasa">Bubuk & Perasa</option>
                    <option value="Kemasan">Kemasan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Satuan Unit:</label>
                  <select
                    value={newIngData.unit}
                    onChange={(e) => setNewIngData({ ...newIngData, unit: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100"
                  >
                    <option value="gram">gram</option>
                    <option value="ml">ml</option>
                    <option value="kaleng">kaleng</option>
                    <option value="pcs">pcs</option>
                    <option value="kg">kg</option>
                    <option value="liter">liter</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Batas Minimum Peringatan Stok (Min. Alert):</label>
                <input
                  type="number"
                  min={0}
                  value={newIngData.minStock}
                  onChange={(e) => setNewIngData({ ...newIngData, minStock: Number(e.target.value) || 0 })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-[#F3E5AB] font-bold"
                />
              </div>

              {!newIngData.id && (
                <div className="pt-2 border-t border-[#D4AF37]/15 space-y-2">
                  <p className="text-[11px] font-bold text-zinc-300">Stok Awal Per Outlet ({newIngData.unit}):</p>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#F3E5AB] mb-1">Outlet 1</label>
                      <input
                        type="number"
                        min={0}
                        value={newIngData.initO1}
                        onChange={(e) => setNewIngData({ ...newIngData, initO1: Number(e.target.value) || 0 })}
                        className="w-full text-xs px-2.5 py-2 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-[#F3E5AB] font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#D4AF37] mb-1">Outlet 2</label>
                      <input
                        type="number"
                        min={0}
                        value={newIngData.initO2}
                        onChange={(e) => setNewIngData({ ...newIngData, initO2: Number(e.target.value) || 0 })}
                        className="w-full text-xs px-2.5 py-2 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-[#F3E5AB] font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-amber-300 mb-1">Outlet 3</label>
                      <input
                        type="number"
                        min={0}
                        value={newIngData.initO3}
                        onChange={(e) => setNewIngData({ ...newIngData, initO3: Number(e.target.value) || 0 })}
                        className="w-full text-xs px-2.5 py-2 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-[#F3E5AB] font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#D4AF37]/15">
                <button
                  type="button"
                  onClick={() => setIsModalIngOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#141519] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-extrabold shadow-sm flex items-center gap-2"
                >
                  <Check className="w-4 h-4" /> Simpan Bahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
