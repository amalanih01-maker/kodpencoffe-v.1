'use client';

import React, { useState } from 'react';
import {
  FlaskConical,
  Plus,
  Trash2,
  X,
  Check,
  Search,
  Pencil,
  ShoppingBag,
  Image as ImageIcon,
  Tags,
} from 'lucide-react';
import { useKodpen, formatDateTime, formatRupiah } from '@/lib/KodpenContext';
import { compressImageFile } from '@/lib/imageUtils';

const formatNumberID = (num: number): string => {
  return new Intl.NumberFormat('id-ID').format(num || 0);
};

export default function KelolaShopPage() {
  const {
    ingredients,
    ingredientStocks,
    ingredientLogs,
    ingredientCategories,
    handleAddIngredientCategory,
    handleDeleteIngredientCategory,
    ingredientUnits,
    handleAddIngredientUnit,
    handleEditIngredientUnit,
    handleDeleteIngredientUnit,
    outlets,
    currentUser,
    activeOutletId,
    handleAdjustIngredientStock,
    handleSetIngredientStock,
    handleSaveIngredientDef,
    handleBelanjaBahanBaku,
    handleDeleteIngredientDef,
    showToast,
  } = useKodpen();

  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);
  const [newUnitName, setNewUnitName] = useState('');
  const [editingUnit, setEditingUnit] = useState<string | null>(null);
  const [editingUnitValue, setEditingUnitValue] = useState('');

  // Modal Tambah Stok (+) / Koreksi (tanpa harga & upload foto sesuai Gambar 1)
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

  // Modal Tambah / Edit Master Bahan Baku (Superadmin)
  const [isModalIngOpen, setIsModalIngOpen] = useState(false);
  const [newIngData, setNewIngData] = useState<any>({
    name: '',
    category: 'Kopi',
    unit: 'gram',
    minStock: 500,
    initO1: 5000,
    initO2: 3000,
    initO3: 3000,
  });

  // Modal Belanja Bahan Baku (Gambar 2 -> Form Gambar 3 + Keterangan, untuk Kasir & Superadmin)
  const [isBelanjaOpen, setIsBelanjaOpen] = useState(false);
  const [isSubmittingBelanja, setIsSubmittingBelanja] = useState(false);
  const [belanjaData, setBelanjaData] = useState<{
    name: string;
    category: string;
    unit: string;
    minStock: number;
    outletQtyMap: Record<string, number>;
    purchasePrice: number;
    purchaseOutletId: string;
    receiptImage: string;
    note: string;
  }>({
    name: '',
    category: 'Kopi',
    unit: 'gram',
    minStock: 500,
    outletQtyMap: {},
    purchasePrice: 0,
    purchaseOutletId: 'OUTLET_1',
    receiptImage: '',
    note: '',
  });

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const kasirOutletId =
    currentUser?.outlet_id ||
    (activeOutletId === 'ALL' ? outlets[0]?.id || 'OUTLET_1' : activeOutletId);
  const isAllOutlets = isSuperadmin && activeOutletId === 'ALL';

  const displayedOutlets = isAllOutlets
    ? outlets
    : outlets.filter(o => o.id === (isSuperadmin ? activeOutletId : kasirOutletId));

  const filteredLogs = isAllOutlets
    ? ingredientLogs
    : ingredientLogs.filter(
        log => log.outletId === (isSuperadmin ? activeOutletId : kasirOutletId)
      );

  const kasirOutlet = outlets.find(o => o.id === kasirOutletId);

  const allCategories = Array.from(
    new Set([
      ...ingredientCategories,
      ...ingredients.map(i => i.category).filter(Boolean),
    ])
  );

  const allUnits = Array.from(
    new Set([
      ...ingredientUnits,
      ...ingredients.map(i => i.unit).filter(Boolean),
    ])
  );

  const filteredIngredients = ingredients.filter(ing => {
    const matchesCat =
      categoryFilter === 'Semua' || ing.category === categoryFilter;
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
      initO3: 3000,
    });
    setIsModalIngOpen(true);
  };

  const handleOpenEditIng = (ing: any) => {
    setNewIngData({
      id: ing.id,
      name: ing.name,
      category: ing.category,
      unit: ing.unit,
      minStock: ing.min_stock ?? ing.minStock ?? 0,
    });
    setIsModalIngOpen(true);
  };

  const handleOpenBelanja = () => {
    const defaultOutlet = isSuperadmin
      ? activeOutletId !== 'ALL'
        ? activeOutletId
        : outlets[0]?.id || 'OUTLET_1'
      : kasirOutletId;

    const initialMap: Record<string, number> = {};
    displayedOutlets.forEach(o => {
      initialMap[o.id] = o.id === defaultOutlet ? 1000 : 0;
    });

    setBelanjaData({
      name: '',
      category: 'Kopi',
      unit: 'gram',
      minStock: 500,
      outletQtyMap: initialMap,
      purchasePrice: 0,
      purchaseOutletId: defaultOutlet,
      receiptImage: '',
      note: '',
    });
    setIsBelanjaOpen(true);
  };

  const handleBelanjaNameChange = (val: string) => {
    const matched = ingredients.find(
      i => i.name.trim().toLowerCase() === val.trim().toLowerCase()
    );
    if (matched) {
      setBelanjaData(prev => ({
        ...prev,
        name: val,
        category: matched.category || prev.category,
        unit: matched.unit || prev.unit,
        minStock: matched.min_stock ?? matched.minStock ?? prev.minStock,
      }));
    } else {
      setBelanjaData(prev => ({ ...prev, name: val }));
    }
  };

  const handleUploadBelanjaReceipt = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setBelanjaData(prev => ({ ...prev, receiptImage: compressed }));
    } catch (err: any) {
      showToast(err?.message || 'Gagal memuat foto struk!', 'error');
    }
  };

  const handleSubmitBelanja = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!belanjaData.name.trim()) {
      showToast('Nama bahan baku wajib diisi!', 'warning');
      return;
    }
    if (Number(belanjaData.purchasePrice) <= 0) {
      showToast('Harga pembelian wajib diisi lebih dari 0!', 'warning');
      return;
    }
    setIsSubmittingBelanja(true);
    try {
      await handleBelanjaBahanBaku(belanjaData);
      setIsBelanjaOpen(false);
    } finally {
      setIsSubmittingBelanja(false);
    }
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
      {/* MAIN RAW MATERIALS CARD (CLEAN MINIMALIS + HIJAU CLEAN) */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        {/* Card Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-100 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-zinc-900 text-base">
                Manajemen Stok Bahan Baku (Raw Materials)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                {isSuperadmin
                  ? 'SUPERADMIN'
                  : `KASIR • ${kasirOutlet?.name || 'OUTLET'} (TAMBAH STOK)`}
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              {isSuperadmin
                ? 'Kelola stok Espresso Beans, SKM, Creamer, Susu UHT, dan belanja bahan baku per outlet'
                : `Tambahkan stok atau catat belanja bahan baku untuk ${kasirOutlet?.name || 'outlet Anda'}. Pengurangan stok dilakukan otomatis saat penjualan.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs font-medium text-zinc-800 bg-white border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 cursor-pointer"
            >
              <option value="Semua">Semua Kategori Bahan</option>
              {allCategories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setIsCatModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-200 text-zinc-700 hover:text-emerald-700 text-xs font-semibold transition flex items-center gap-1.5 shrink-0"
            >
              <Tags className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tambah Kategori</span>
            </button>

            <button
              type="button"
              onClick={() => setIsUnitModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-200 text-zinc-700 hover:text-emerald-700 text-xs font-semibold transition flex items-center gap-1.5 shrink-0"
            >
              <Pencil className="w-3.5 h-3.5 text-emerald-600" />
              <span>Satuan Unit</span>
            </button>

            <div className="relative flex-1 sm:w-48">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari bahan baku..."
                className="w-full pl-10 pr-3.5 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:bg-white transition"
              />
            </div>

            <button
              type="button"
              onClick={handleOpenBelanja}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5 shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Belanja Bahan Baku</span>
            </button>

            {isSuperadmin && (
              <button
                type="button"
                onClick={handleOpenAddIng}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold transition flex items-center gap-1.5 shrink-0"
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
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-4">
              <FlaskConical className="w-7 h-7" />
            </div>
            <h4 className="font-bold text-zinc-900 text-base mb-1">
              {ingredients.length === 0
                ? 'Belum Ada Bahan Baku'
                : 'Bahan Baku Tidak Ditemukan'}
            </h4>
            <p className="text-xs text-zinc-500 max-w-sm mb-5">
              {ingredients.length === 0
                ? 'Daftar bahan baku masih kosong. Klik tombol di bawah untuk mencatat belanja bahan baku.'
                : 'Tidak ada bahan baku yang cocok dengan kategori atau pencarian Anda.'}
            </p>
            {ingredients.length === 0 && (
              <button
                type="button"
                onClick={handleOpenBelanja}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Belanja Bahan Baku Sekarang
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-200 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  <th className="py-3.5 px-5">NAMA BAHAN BAKU</th>
                  <th className="py-3.5 px-4">KATEGORI & SATUAN</th>
                  {displayedOutlets.map(o => (
                    <th key={o.id} className="py-3.5 px-4 text-center">
                      {o.name.replace('Cabang ', '').toUpperCase()}
                    </th>
                  ))}
                  {isSuperadmin && (
                    <>
                      <th className="py-3.5 px-4 text-center">
                        {isAllOutlets ? 'TOTAL SEMUA' : 'TOTAL OUTLET'}
                      </th>
                      <th className="py-3.5 px-5 text-right">KELOLA BAHAN</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredIngredients.map(ing => {
                  const minAlert = ing.min_stock ?? ing.minStock ?? 0;
                  const totalStock = displayedOutlets.reduce(
                    (sum, o) => sum + (ingredientStocks[o.id]?.[ing.id] ?? 0),
                    0
                  );

                  return (
                    <tr key={ing.id} className="hover:bg-zinc-50/80 transition">
                      <td className="py-4 px-5">
                        <p className="font-bold text-zinc-900 text-xs">{ing.name}</p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          Min. Alert: {formatNumberID(minAlert)} {ing.unit}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-700 text-[11px] font-medium">
                            {ing.category}
                          </span>
                          <span className="text-zinc-500 font-semibold text-[11px]">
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
                                    ? 'border-amber-300 bg-amber-50'
                                    : 'border-zinc-200 bg-zinc-50'
                                }`}
                              >
                                <span
                                  className={`font-bold min-w-[26px] text-center ${
                                    isLow ? 'text-amber-700' : 'text-zinc-900'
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
                                        amount:
                                          ing.unit === 'kaleng' ||
                                          ing.unit === 'pcs'
                                            ? 10
                                            : 1000,
                                        note: isSuperadmin
                                          ? 'Restock Bahan Baku Masuk'
                                          : `Restock Kasir (${currentUser?.name})`,
                                      })
                                    }
                                    className="w-5 h-5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition"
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
                                        note: 'Koreksi Stok Opname',
                                      })
                                    }
                                    className="w-5 h-5 rounded-full hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900 flex items-center justify-center transition"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              {isLow && (
                                <span className="text-[10px] font-semibold text-amber-600 mt-1">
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
                            <span className="font-bold text-zinc-900 text-xs">
                              {formatNumberID(totalStock)}
                            </span>{' '}
                            <span className="text-zinc-500 text-[11px] font-medium">
                              {ing.unit}
                            </span>
                          </td>

                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenEditIng(ing)}
                                className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-200 text-zinc-700 hover:text-emerald-700 font-semibold text-[11px] transition"
                              >
                                Edit Info
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteIngredientDef(ing.id)}
                                title="Hapus Bahan Baku"
                                className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition"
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
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-zinc-100">
          <h4 className="font-bold text-zinc-900 text-sm">
            Riwayat Mutasi Stok Bahan Baku
          </h4>
          <p className="text-xs text-zinc-500">
            Log otomatis pengurangan dari penjualan POS dan penambahan restock / belanja bahan
          </p>
        </div>
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-zinc-400 text-xs">
            Belum ada log mutasi bahan baku.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-72">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                  <th className="py-2.5 px-4">WAKTU</th>
                  <th className="py-2.5 px-4">OUTLET</th>
                  <th className="py-2.5 px-4">BAHAN BAKU</th>
                  <th className="py-2.5 px-4">JENIS</th>
                  <th className="py-2.5 px-4">PERUBAHAN</th>
                  <th className="py-2.5 px-4">CATATAN</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-zinc-50/70">
                    <td className="py-2.5 px-4 text-zinc-500">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-zinc-800">
                      {outlets.find(o => o.id === log.outletId)?.name || 'Outlet 1'}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-zinc-900">
                      {log.ingredientName}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.type.includes('+')
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {log.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-bold font-mono text-zinc-900">
                      {log.delta}
                    </td>
                    <td className="py-2.5 px-4 text-zinc-500">{log.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL RESTOCK (+) / KOREKSI (GAMBAR 1: TANPA HARGA & UPLOAD FOTO) */}
      {ingStockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  {ingStockModal.mode === 'restock'
                    ? 'Tambah Stok Bahan (+)'
                    : 'Koreksi Stok Bahan'}
                </h3>
                <p className="text-[11px] text-zinc-500">
                  {ingStockModal.ingredientName} •{' '}
                  <strong className="text-zinc-800">{ingStockModal.outletName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIngStockModal(null)}
                className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmIngStock} className="mt-4 space-y-4">
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-medium">Stok Saat Ini:</span>
                <span className="font-bold text-zinc-900">
                  {formatNumberID(ingStockModal.currentStock)} {ingStockModal.unit}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  {ingStockModal.mode === 'restock'
                    ? `Jumlah Tambahan (${ingStockModal.unit}):`
                    : `Set Stok Baru (${ingStockModal.unit}):`}
                </label>
                <input
                  type="number"
                  min={ingStockModal.mode === 'restock' ? 1 : 0}
                  value={ingStockModal.amount}
                  onChange={(e) =>
                    setIngStockModal({
                      ...ingStockModal,
                      amount: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full text-sm font-bold px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  required
                />
              </div>

              {ingStockModal.mode === 'restock' && (
                <div className="flex flex-wrap gap-1.5">
                  {(ingStockModal.unit === 'kaleng' ||
                  ingStockModal.unit === 'pcs'
                    ? [5, 10, 24, 50]
                    : [500, 1000, 2500, 5000]
                  ).map(q => (
                    <button
                      key={q}
                      type="button"
                      onClick={() =>
                        setIngStockModal({ ...ingStockModal, amount: q })
                      }
                      className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-emerald-600 text-zinc-700 hover:text-white border border-zinc-200 font-semibold text-[11px] transition"
                    >
                      +{formatNumberID(q)}
                    </button>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Catatan:
                </label>
                <input
                  type="text"
                  value={ingStockModal.note}
                  onChange={(e) =>
                    setIngStockModal({ ...ingStockModal, note: e.target.value })
                  }
                  placeholder="Contoh: Kiriman Supplier"
                  className="w-full text-xs px-3.5 py-2 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIngStockModal(null)}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Simpan Stok
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BELANJA BAHAN BAKU (GAMBAR 2 -> FORM GAMBAR 3 + KETERANGAN) */}
      {isBelanjaOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Belanja Bahan Baku
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Otomatis menambah stok dan mencatat pengeluaran di Dashboard Keuangan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBelanjaOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitBelanja} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Nama Bahan Baku:
                </label>
                <input
                  type="text"
                  list="kodpen-ingredients-list"
                  value={belanjaData.name}
                  onChange={(e) => handleBelanjaNameChange(e.target.value)}
                  placeholder="Contoh: Espresso Beans (House Blend)"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  required
                />
                <datalist id="kodpen-ingredients-list">
                  {ingredients.map(i => (
                    <option key={i.id} value={i.name} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Kategori:
                  </label>
                  <select
                    value={belanjaData.category}
                    onChange={(e) =>
                      setBelanjaData({ ...belanjaData, category: e.target.value })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900"
                  >
                    {allCategories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-zinc-800">
                      Satuan Unit:
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsUnitModalOpen(true)}
                      className="text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      Kelola Unit
                    </button>
                  </div>
                  <select
                    value={belanjaData.unit}
                    onChange={(e) =>
                      setBelanjaData({ ...belanjaData, unit: e.target.value })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900"
                  >
                    {allUnits.map(u => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Batas Minimum Peringatan Stok (Min. Alert):
                </label>
                <input
                  type="number"
                  min={0}
                  value={belanjaData.minStock}
                  onChange={(e) =>
                    setBelanjaData({
                      ...belanjaData,
                      minStock: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div className="pt-2 border-t border-zinc-100 space-y-2">
                <p className="text-[11px] font-semibold text-zinc-700">
                  Jumlah / Stok Masuk Per Outlet ({belanjaData.unit}):
                </p>
                <div
                  className={`grid gap-2.5 ${
                    displayedOutlets.length >= 3
                      ? 'grid-cols-3'
                      : displayedOutlets.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-1'
                  }`}
                >
                  {displayedOutlets.map(o => (
                    <div key={o.id}>
                      <label className="block text-[10px] font-semibold text-zinc-500 mb-1 truncate">
                        {o.name}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={belanjaData.outletQtyMap[o.id] ?? 0}
                        onChange={(e) =>
                          setBelanjaData({
                            ...belanjaData,
                            outletQtyMap: {
                              ...belanjaData.outletQtyMap,
                              [o.id]: Number(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full text-xs px-2.5 py-2 rounded-xl bg-white border border-zinc-200 text-zinc-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-100 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      Harga Pembelian (Rp):
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={belanjaData.purchasePrice || ''}
                      onChange={(e) =>
                        setBelanjaData({
                          ...belanjaData,
                          purchasePrice: Number(e.target.value) || 0,
                        })
                      }
                      placeholder="Contoh: 250000"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      Catat Pengeluaran di Outlet:
                    </label>
                    <select
                      value={belanjaData.purchaseOutletId}
                      disabled={!isSuperadmin}
                      onChange={(e) =>
                        setBelanjaData({
                          ...belanjaData,
                          purchaseOutletId: e.target.value,
                        })
                      }
                      className="w-full text-xs px-3 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 disabled:bg-zinc-50 disabled:text-zinc-600"
                    >
                      {outlets.map(o => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {Number(belanjaData.purchasePrice) > 0 && (
                  <p className="text-[11px] text-emerald-700 font-medium">
                    Otomatis masuk ke pengeluaran Dashboard Keuangan sebesar{' '}
                    {formatRupiah(Number(belanjaData.purchasePrice))}.
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Foto Struk Pembelian:
                  </label>
                  <label className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 hover:bg-emerald-50/60 hover:border-emerald-300 text-zinc-600 text-xs font-medium cursor-pointer transition">
                    <ImageIcon className="w-4 h-4 text-emerald-600" />
                    <span>
                      {belanjaData.receiptImage
                        ? 'Ganti Foto Struk Pembelian'
                        : 'Pilih / Foto Struk Pembelian'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadBelanjaReceipt}
                      className="hidden"
                    />
                  </label>
                  {belanjaData.receiptImage && (
                    <div className="mt-2 relative inline-block">
                      <img
                        src={belanjaData.receiptImage}
                        alt="Foto Struk Pembelian"
                        className="h-24 rounded-xl border border-zinc-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setBelanjaData({ ...belanjaData, receiptImage: '' })
                        }
                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Keterangan:
                  </label>
                  <textarea
                    rows={2}
                    value={belanjaData.note}
                    onChange={(e) =>
                      setBelanjaData({ ...belanjaData, note: e.target.value })
                    }
                    placeholder="Contoh: Beli di Toko Kopi Jaya / Supplier A"
                    className="w-full text-xs px-3.5 py-2 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 resize-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsBelanjaOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBelanja}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-2 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSubmittingBelanja ? 'Menyimpan...' : 'Simpan Belanja'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / EDIT INFO MASTER BAHAN BAKU (SUPERADMIN ONLY) */}
      {isSuperadmin && isModalIngOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="font-bold text-zinc-900 text-base">
                {newIngData.id ? 'Edit Info Bahan Baku' : 'Tambah Bahan Baku Baru'}
              </h3>
              <button
                onClick={() => setIsModalIngOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveIng} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Nama Bahan Baku:
                </label>
                <input
                  type="text"
                  value={newIngData.name}
                  onChange={(e) =>
                    setNewIngData({ ...newIngData, name: e.target.value })
                  }
                  placeholder="Contoh: Espresso Beans (House Blend)"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Kategori:
                  </label>
                  <select
                    value={newIngData.category}
                    onChange={(e) =>
                      setNewIngData({ ...newIngData, category: e.target.value })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900"
                  >
                    {allCategories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-zinc-800">
                      Satuan Unit:
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsUnitModalOpen(true)}
                      className="text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      Kelola Unit
                    </button>
                  </div>
                  <select
                    value={newIngData.unit}
                    onChange={(e) =>
                      setNewIngData({ ...newIngData, unit: e.target.value })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900"
                  >
                    {allUnits.map(u => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Batas Minimum Peringatan Stok (Min. Alert):
                </label>
                <input
                  type="number"
                  min={0}
                  value={newIngData.minStock}
                  onChange={(e) =>
                    setNewIngData({
                      ...newIngData,
                      minStock: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 font-bold"
                />
              </div>

              {!newIngData.id && (
                <div className="pt-2 border-t border-zinc-100 space-y-2">
                  <p className="text-[11px] font-semibold text-zinc-700">
                    Stok Awal Per Outlet ({newIngData.unit}):
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {outlets.slice(0, 3).map((o, idx) => {
                      const field = `initO${idx + 1}`;
                      return (
                        <div key={o.id}>
                          <label className="block text-[10px] font-semibold text-zinc-500 mb-1 truncate">
                            {o.name}
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={newIngData[field] ?? 0}
                            onChange={(e) =>
                              setNewIngData({
                                ...newIngData,
                                [field]: Number(e.target.value) || 0,
                              })
                            }
                            className="w-full text-xs px-2.5 py-2 rounded-xl bg-white border border-zinc-200 text-zinc-900 font-bold"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsModalIngOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs flex items-center gap-2"
                >
                  <Check className="w-4 h-4" /> Simpan Bahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH & KELOLA KATEGORI BAHAN */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Tambah & Kelola Kategori Bahan
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Tambahkan kategori baru atau hapus kategori yang tidak dipakai
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCategoryName.trim()) return;
                handleAddIngredientCategory(newCategoryName);
                setNewCategoryName('');
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Nama kategori baru (mis. Topping)..."
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            </form>

            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-1">
              {ingredientCategories.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-6">
                  Belum ada kategori bahan.
                </p>
              ) : (
                ingredientCategories.map(cat => (
                  <div
                    key={cat}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200"
                  >
                    <span className="text-xs font-semibold text-zinc-800">
                      {cat}
                    </span>
                    <button
                      type="button"
                      title={`Hapus kategori ${cat}`}
                      onClick={() => {
                        handleDeleteIngredientCategory(cat);
                        if (categoryFilter === cat) setCategoryFilter('Semua');
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 flex justify-end">
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH, EDIT & HAPUS SATUAN UNIT */}
      {isUnitModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Kelola Satuan Unit Bahan
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Tambah, ubah, atau hapus satuan unit bahan baku
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsUnitModalOpen(false);
                  setEditingUnit(null);
                }}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newUnitName.trim()) return;
                handleAddIngredientUnit(newUnitName);
                setNewUnitName('');
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                value={newUnitName}
                onChange={(e) => setNewUnitName(e.target.value)}
                placeholder="Nama satuan baru (mis. botol, pack)..."
                className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            </form>

            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-1">
              {ingredientUnits.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-6">
                  Belum ada satuan unit.
                </p>
              ) : (
                ingredientUnits.map(unit => {
                  const isEditing = editingUnit === unit;
                  return (
                    <div
                      key={unit}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200"
                    >
                      {isEditing ? (
                        <input
                          type="text"
                          value={editingUnitValue}
                          onChange={(e) => setEditingUnitValue(e.target.value)}
                          autoFocus
                          className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-white border border-emerald-300 text-zinc-900 font-semibold focus:outline-none"
                        />
                      ) : (
                        <span className="text-xs font-semibold text-zinc-800">
                          {unit}
                        </span>
                      )}

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                const trimmed = editingUnitValue.trim();
                                await handleEditIngredientUnit(unit, trimmed);
                                if (trimmed && belanjaData.unit === unit) {
                                  setBelanjaData(prev => ({ ...prev, unit: trimmed }));
                                }
                                if (trimmed && newIngData.unit === unit) {
                                  setNewIngData((prev: any) => ({ ...prev, unit: trimmed }));
                                }
                                setEditingUnit(null);
                              }}
                              className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition"
                              title="Simpan"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingUnit(null)}
                              className="p-1.5 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-600 transition"
                              title="Batal"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              title={`Edit satuan ${unit}`}
                              onClick={() => {
                                setEditingUnit(unit);
                                setEditingUnitValue(unit);
                              }}
                              className="p-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-200 text-zinc-600 hover:text-emerald-700 transition"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title={`Hapus satuan ${unit}`}
                              onClick={() => handleDeleteIngredientUnit(unit)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsUnitModalOpen(false);
                  setEditingUnit(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
