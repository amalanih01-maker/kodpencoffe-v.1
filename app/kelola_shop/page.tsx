'use client';

import React, { useState } from 'react';
import { 
  Boxes, 
  FlaskConical, 
  Plus, 
  Minus, 
  Trash2, 
  X, 
  RefreshCw, 
  History, 
  Coffee,
  Check,
  Package
} from 'lucide-react';
import { useKodpen, formatDateTime } from '@/lib/KodpenContext';

export default function KelolaShopPage() {
  const { 
    products, 
    ingredients, 
    stocks, 
    ingredientStocks, 
    ingredientLogs, 
    outlets, 
    activeOutletId, 
    handleAdjustProductStock, 
    handleAdjustIngredientStock, 
    handleSaveIngredientDef, 
    handleDeleteIngredientDef,
    showToast
  } = useKodpen();

  const [activeTab, setActiveTab] = useState<'products' | 'ingredients'>('ingredients');
  const [isModalIngOpen, setIsModalIngOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [selectedIng, setSelectedIng] = useState<any>(null);
  const [restockQty, setRestockQty] = useState<number>(1000);
  const [restockNote, setRestockNote] = useState<string>('Penerimaan Supplier');

  const [newIngData, setNewIngData] = useState<any>({
    name: '',
    category: 'Kopi',
    unit: 'gram',
    minStock: 200,
    initO1: 5000,
    initO2: 3000,
    initO3: 3000
  });

  const outlet = outlets.find(o => o.id === activeOutletId);
  const currentProdStocks = stocks[activeOutletId] || {};
  const currentIngStocks = ingredientStocks[activeOutletId] || {};

  const handleOpenAddIng = () => {
    setNewIngData({
      name: '',
      category: 'Kopi',
      unit: 'gram',
      minStock: 200,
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
      minStock: ing.minStock
    });
    setIsModalIngOpen(true);
  };

  const handleSaveIng = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIngData.name) {
      showToast('Nama bahan baku wajib diisi!', 'warning');
      return;
    }
    await handleSaveIngredientDef(newIngData);
    setIsModalIngOpen(false);
  };

  const handleOpenRestock = (ing: any) => {
    setSelectedIng(ing);
    setRestockQty(1000);
    setRestockNote('Restock Bahan Baku Masuk');
    setIsRestockModalOpen(true);
  };

  const handleExecuteRestock = async () => {
    if (!selectedIng) return;
    await handleAdjustIngredientStock(activeOutletId, selectedIng.id, restockQty, 'Restock Masuk (+)', restockNote);
    setIsRestockModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header & Sub-Tab Switcher */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-bold text-slate-900 text-base">Manajemen Stok & Bahan Baku</h3>
          <p className="text-xs text-slate-500">
            Outlet Aktif: <strong className="text-indigo-600">{outlet?.name}</strong> ({outlet?.code})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('ingredients')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === 'ingredients'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>Stok Bahan Baku (BOM)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === 'products'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Stok Produk Jadi</span>
          </button>
        </div>
      </div>

      {/* TAB 1: INGREDIENTS */}
      {activeTab === 'ingredients' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Inventaris Bahan Baku Mentah</h4>
                <p className="text-xs text-slate-500">Stok biji kopi, susu, sirup yang otomatis berkurang saat kasir menjual kopi</p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddIng}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Tambah Bahan Baku Baru
              </button>
            </div>

            {ingredients.length === 0 ? (
              <div className="p-16 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <FlaskConical className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-slate-800 text-base mb-1">Belum Ada Bahan Baku</h4>
                <p className="text-xs text-slate-500 max-w-sm mb-5">
                  Daftar bahan baku masih kosong. Tambahkan biji kopi, susu, gula aren, atau sirup untuk resep produk Anda.
                </p>
                <button
                  type="button"
                  onClick={handleOpenAddIng}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Tambah Bahan Baku Sekarang
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                      <th className="py-3 px-5">NAMA BAHAN BAKU</th>
                      <th className="py-3 px-5">KATEGORI</th>
                      <th className="py-3 px-5">SATUAN</th>
                      <th className="py-3 px-5">MIN. STOK</th>
                      <th className="py-3 px-5 font-bold text-indigo-600">STOK SAAT INI</th>
                      <th className="py-3 px-5 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ingredients.map(ing => {
                      const stockVal = currentIngStocks[ing.id] ?? 0;
                      const minLimit = ing.min_stock ?? ing.minStock ?? 0;
                      const isLow = stockVal <= minLimit;
                      return (
                        <tr key={ing.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-5 font-bold text-slate-800">{ing.name}</td>
                          <td className="py-3 px-5">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
                              {ing.category}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-slate-600">{ing.unit}</td>
                          <td className="py-3 px-5 text-slate-500">{minLimit} {ing.unit}</td>
                          <td className="py-3 px-5">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                              isLow ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isLow ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                              {stockVal} {ing.unit}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenRestock(ing)}
                                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center gap-1 transition"
                              >
                                <Plus className="w-3.5 h-3.5" /> Restock
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEditIng(ing)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteIngredientDef(ing.id)}
                                className="p-1.5 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* MUTATION LOGS TABLE */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-4 sm:p-5 border-b border-slate-100">
              <h4 className="font-bold text-slate-900 text-sm">Riwayat Mutasi Stok Bahan Baku</h4>
              <p className="text-xs text-slate-500">Log otomatis pengurangan dari penjualan POS dan penambahan restock</p>
            </div>
            {ingredientLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Belum ada log mutasi bahan baku.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                      <th className="py-2.5 px-4">WAKTU</th>
                      <th className="py-2.5 px-4">OUTLET</th>
                      <th className="py-2.5 px-4">BAHAN BAKU</th>
                      <th className="py-2.5 px-4">JENIS</th>
                      <th className="py-2.5 px-4">PERUBAHAN</th>
                      <th className="py-2.5 px-4">CATATAN</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ingredientLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 px-4 text-slate-500">{formatDateTime(log.timestamp)}</td>
                        <td className="py-2.5 px-4 font-semibold text-slate-700">{outlets.find(o => o.id === log.outletId)?.name || 'Outlet 1'}</td>
                        <td className="py-2.5 px-4 font-bold text-slate-800">{log.ingredientName}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.type.includes('+') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {log.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-bold font-mono text-slate-900">{log.delta}</td>
                        <td className="py-2.5 px-4 text-slate-500">{log.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCT STOCKS */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="p-4 sm:p-5 border-b border-slate-100">
            <h4 className="font-bold text-slate-900 text-sm">Stok Produk Jadi</h4>
            <p className="text-xs text-slate-500">Sesuaikan jumlah unit minuman/makanan siap saji per outlet</p>
          </div>

          {products.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center justify-center">
              <Package className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-xs text-slate-400">Belum ada produk yang terdaftar.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-5">PRODUK</th>
                    <th className="py-3 px-5">KATEGORI</th>
                    <th className="py-3 px-5 font-bold text-indigo-600">STOK SAAT INI</th>
                    <th className="py-3 px-5 text-right">PENYESUAIAN STOK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map(prod => {
                    const st = currentProdStocks[prod.id] ?? 0;
                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-5 font-bold text-slate-800">{prod.name}</td>
                        <td className="py-3.5 px-5 text-slate-500">{prod.category}</td>
                        <td className="py-3.5 px-5 font-black text-indigo-600 text-sm">{st} cup/porsi</td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustProductStock(activeOutletId, prod.id, -1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdjustProductStock(activeOutletId, prod.id, 1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdjustProductStock(activeOutletId, prod.id, 10)}
                              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px]"
                            >
                              +10
                            </button>
                          </div>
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

      {/* MODAL INGREDIENT DEF */}
      {isModalIngOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {newIngData.id ? 'Edit Bahan Baku' : 'Tambah Bahan Baku Baru'}
              </h3>
              <button onClick={() => setIsModalIngOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveIng} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Bahan Baku:</label>
                <input
                  type="text"
                  value={newIngData.name}
                  onChange={(e) => setNewIngData({ ...newIngData, name: e.target.value })}
                  placeholder="Contoh: Biji Kopi Arabika House Blend"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kategori:</label>
                  <select
                    value={newIngData.category}
                    onChange={(e) => setNewIngData({ ...newIngData, category: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Kopi">Kopi</option>
                    <option value="Susu & Dairy">Susu & Dairy</option>
                    <option value="Sirup & Gula">Sirup & Gula</option>
                    <option value="Bubuk & Perasa">Bubuk & Perasa</option>
                    <option value="Kemasan">Kemasan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Satuan Unit:</label>
                  <select
                    value={newIngData.unit}
                    onChange={(e) => setNewIngData({ ...newIngData, unit: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="gram">gram (gr)</option>
                    <option value="ml">mililiter (ml)</option>
                    <option value="pcs">pcs / lembar</option>
                    <option value="kg">kilogram (kg)</option>
                    <option value="liter">liter (lt)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Batas Minimum Peringatan Stok:</label>
                <input
                  type="number"
                  value={newIngData.minStock}
                  onChange={(e) => setNewIngData({ ...newIngData, minStock: Number(e.target.value) || 0 })}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalIngOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center gap-2"
                >
                  <Check className="w-4 h-4" /> Simpan Bahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL RESTOCK INGREDIENT */}
      {isRestockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Restock: {selectedIng?.name}</h3>
              <button onClick={() => setIsRestockModalOpen(false)} className="p-1 rounded-lg text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Jumlah Tambahan ({selectedIng?.unit}):
              </label>
              <input
                type="number"
                value={restockQty}
                onChange={(e) => setRestockQty(Number(e.target.value) || 0)}
                className="w-full text-sm font-bold px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Catatan / Supplier:</label>
              <input
                type="text"
                value={restockNote}
                onChange={(e) => setRestockNote(e.target.value)}
                placeholder="Contoh: Beli dari Roastery X"
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsRestockModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleExecuteRestock}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
              >
                Konfirmasi Restock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
