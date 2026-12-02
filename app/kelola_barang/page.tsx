'use client';

import React, { useState } from 'react';
import {
  Package,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
  Check,
  FlaskConical,
  Store,
  Image as ImageIcon,
} from 'lucide-react';
import { useKodpen, formatRupiah } from '@/lib/KodpenContext';
import { Product } from '@/lib/types';
import { compressImageFile } from '@/lib/imageUtils';

export default function KelolaBarangPage() {
  const {
    products,
    ingredients,
    outlets,
    activeOutletId,
    handleSaveProduct,
    handleDeleteProduct,
    showToast,
  } = useKodpen();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<any>({
    name: '',
    category: 'Kopi',
    addOnCategory: 'Kopi',
    outletIds: ['ALL'],
    price: 20000,
    image: '',
    active: true,
    recipe: [],
    initO1: 15,
    initO2: 10,
    initO3: 10,
  });

  const isAllOutlets = activeOutletId === 'ALL';
  const activeOutletObj = outlets.find(o => o.id === activeOutletId);

  const displayedProducts = isAllOutlets
    ? products
    : products.filter(
        p =>
          !p.outletIds ||
          p.outletIds.length === 0 ||
          p.outletIds.includes('ALL') ||
          p.outletIds.includes(activeOutletId)
      );

  const handleOpenAdd = () => {
    setEditProduct({
      name: '',
      category: 'Kopi',
      addOnCategory: 'Kopi',
      outletIds: [isAllOutlets ? 'ALL' : activeOutletId],
      price: 20000,
      image: '',
      active: true,
      recipe: [],
      initO1: 15,
      initO2: 10,
      initO3: 10,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod: Product) => {
    const normalizedCat =
      prod.category === 'Makanan' || prod.category === 'Snack'
        ? 'Makanan & Snack'
        : prod.category;
    setEditProduct({
      id: prod.id,
      name: prod.name,
      category: normalizedCat,
      addOnCategory: prod.addOnCategory || 'Kopi',
      outletIds:
        prod.outletIds && prod.outletIds.length > 0 ? prod.outletIds : ['ALL'],
      price: prod.price,
      image: prod.image,
      active: prod.active,
      recipe: prod.recipe || [],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct.name) {
      showToast('Nama produk wajib diisi!', 'warning');
      return;
    }
    await handleSaveProduct(editProduct);
    setIsModalOpen(false);
  };

  const handleAddRecipeItem = () => {
    if (ingredients.length === 0) {
      showToast(
        'Belum ada bahan baku terdaftar! Tambahkan di menu Stok Bahan Baku.',
        'warning'
      );
      return;
    }
    const defaultIng = ingredients[0];
    setEditProduct({
      ...editProduct,
      recipe: [...(editProduct.recipe || []), { ingredientId: defaultIng.id, qty: 15 }],
    });
  };

  const handleUpdateRecipeItem = (index: number, field: string, val: any) => {
    const updated = [...(editProduct.recipe || [])];
    updated[index] = { ...updated[index], [field]: val };
    setEditProduct({ ...editProduct, recipe: updated });
  };

  const handleRemoveRecipeItem = (index: number) => {
    const updated = [...(editProduct.recipe || [])];
    updated.splice(index, 1);
    setEditProduct({ ...editProduct, recipe: updated });
  };

  const handleUploadProductImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 420, 0.65);
      setEditProduct((prev: any) => ({ ...prev, image: compressed }));
    } catch (err: any) {
      showToast(err?.message || 'Gagal memproses foto produk!', 'error');
    }
  };

  const getOutletBadgeText = (prod: Product) => {
    if (!prod.outletIds || prod.outletIds.length === 0 || prod.outletIds.includes('ALL')) {
      return 'Semua Outlet';
    }
    return prod.outletIds
      .map(id => outlets.find(o => o.id === id)?.name || id)
      .join(', ');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-zinc-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-zinc-900 text-base">
                Katalog Master Produk & Resep
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                {isAllOutlets ? 'Semua Outlet' : activeOutletObj?.name || activeOutletId}
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Kelola menu kopi, harga, outlet penempatan, serta komposisi bahan baku (BOM)
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk Baru</span>
          </button>
        </div>

        {/* Content */}
        {displayedProducts.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-zinc-100 border border-zinc-200 text-zinc-500 flex items-center justify-center mb-4">
              <Package className="w-7 h-7" />
            </div>
            <h4 className="font-bold text-zinc-900 text-base mb-1">
              Belum Ada Menu / Produk {isAllOutlets ? '' : `di ${activeOutletObj?.name}`}
            </h4>
            <p className="text-xs text-zinc-500 max-w-sm mb-5">
              Klik tombol di bawah untuk menambahkan menu baru dan memilih outlet tampilnya.
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Tambah Produk Sekarang
            </button>
          </div>
        ) : (
          <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {displayedProducts.map(prod => (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-zinc-200 overflow-hidden flex flex-col justify-between shadow-2xs"
              >
                <div>
                  <div className="relative h-44 bg-zinc-100">
                    <img
                      src={
                        prod.image ||
                        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80'
                      }
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 border border-zinc-200 text-zinc-800 text-[11px] font-bold">
                      {prod.category === 'Add Ons' && prod.addOnCategory
                        ? `Add Ons • ${prod.addOnCategory}`
                        : prod.category}
                    </span>
                    <span
                      className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        prod.active
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {prod.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                    <span className="absolute bottom-2.5 left-3 px-2 py-0.5 rounded-md bg-white/95 border border-zinc-200 text-zinc-700 text-[10px] font-semibold inline-flex items-center gap-1">
                      <Store className="w-3 h-3 text-emerald-600" />
                      {getOutletBadgeText(prod)}
                    </span>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm leading-tight">
                        {prod.name}
                      </h4>
                      <p className="text-zinc-900 font-black text-base mt-0.5">
                        {formatRupiah(prod.price)}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-zinc-100">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
                        <FlaskConical className="w-3 h-3 text-zinc-500" /> KOMPOSISI BAHAN BAKU:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {prod.recipe && prod.recipe.length > 0 ? (
                          prod.recipe.map((r, idx) => {
                            const ing = ingredients.find(i => i.id === r.ingredientId);
                            return ing ? (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-700 text-[11px] font-medium"
                              >
                                {ing.name}: <strong>{r.qty} {ing.unit}</strong>
                              </span>
                            ) : null;
                          })
                        ) : (
                          <span className="text-[11px] text-zinc-400 italic">
                            Tidak terhubung ke bahan baku
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-zinc-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(prod)}
                    className="flex-1 py-2 px-3 rounded-xl bg-zinc-100 hover:bg-emerald-600 text-zinc-800 hover:text-white border border-zinc-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Edit Produk & Resep</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(prod.id)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL EDIT / TAMBAH PRODUK */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="font-bold text-zinc-900 text-base">
                {editProduct.id ? 'Edit Produk & Resep' : 'Tambah Produk Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Nama Produk:
                </label>
                <input
                  type="text"
                  value={editProduct.name}
                  onChange={(e) =>
                    setEditProduct({ ...editProduct, name: e.target.value })
                  }
                  placeholder="Contoh: Kopi Susu Gula Aren"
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
                    value={editProduct.category}
                    onChange={(e) =>
                      setEditProduct({ ...editProduct, category: e.target.value })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  >
                    <option value="Kopi">Kopi</option>
                    <option value="Non-Kopi">Non-Kopi</option>
                    <option value="Makanan & Snack">Makanan & Snack</option>
                    <option value="Add Ons">Add Ons</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Harga Jual (Rp):
                  </label>
                  <input
                    type="number"
                    value={editProduct.price}
                    onChange={(e) =>
                      setEditProduct({
                        ...editProduct,
                        price: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    required
                  />
                </div>
              </div>

              {/* Kategori Add Ons -> muncul pilihan Kopi, Non-Kopi, Makanan & Snack */}
              {editProduct.category === 'Add Ons' && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                  <label className="block text-xs font-semibold text-emerald-900">
                    Kategori Add Ons (Tujuan Struk):
                  </label>
                  <select
                    value={editProduct.addOnCategory || 'Kopi'}
                    onChange={(e) =>
                      setEditProduct({
                        ...editProduct,
                        addOnCategory: e.target.value,
                      })
                    }
                    className="w-full text-xs px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-zinc-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  >
                    <option value="Kopi">Kopi (Masuk Struk Barista)</option>
                    <option value="Non-Kopi">Non-Kopi (Masuk Struk Barista)</option>
                    <option value="Makanan & Snack">
                      Makanan & Snack (Masuk Struk Dapur)
                    </option>
                  </select>
                  <p className="text-[10px] text-emerald-700">
                    Add Ons kategori Kopi / Non-Kopi otomatis cetak ke Barista; Makanan & Snack otomatis ke Dapur.
                  </p>
                </div>
              )}

              {/* Pilihan Outlet Tampil */}
              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Tampilkan di Outlet:
                </label>
                <select
                  value={editProduct.outletIds?.[0] || 'ALL'}
                  onChange={(e) =>
                    setEditProduct({
                      ...editProduct,
                      outletIds: [e.target.value],
                    })
                  }
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                >
                  <option value="ALL">Semua Outlet</option>
                  {outlets.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.code}) — Khusus outlet ini saja
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-800 mb-1">
                  Foto Produk:
                </label>
                <label className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 hover:bg-emerald-50/60 hover:border-emerald-300 text-zinc-600 text-xs font-medium cursor-pointer transition">
                  <ImageIcon className="w-4 h-4 text-emerald-600" />
                  <span>
                    {editProduct.image ? 'Ganti Foto Produk' : 'Upload Foto Produk'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadProductImage}
                    className="hidden"
                  />
                </label>
                {editProduct.image && (
                  <div className="mt-2 relative inline-block">
                    <img
                      src={editProduct.image}
                      alt="Preview Produk"
                      className="h-24 w-24 rounded-xl border border-zinc-200 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setEditProduct({ ...editProduct, image: '' })}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {/* Recipe Ingredients BOM */}
              <div className="pt-2 border-t border-zinc-100">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-zinc-800 flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-zinc-500" />
                    Resep Bahan Baku (BOM Auto-Deduct):
                  </label>
                  <button
                    type="button"
                    onClick={handleAddRecipeItem}
                    className="text-[11px] font-semibold text-emerald-700 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Tambah Bahan
                  </button>
                </div>

                <div className="space-y-2">
                  {!editProduct.recipe || editProduct.recipe.length === 0 ? (
                    <p className="text-[11px] text-zinc-400 italic bg-zinc-50 p-3 rounded-xl border border-dashed border-zinc-200 text-center">
                      Produk ini belum dikaitkan ke bahan baku.
                    </p>
                  ) : (
                    editProduct.recipe.map((r: any, idx: number) => {
                      const selectedIng = ingredients.find(i => i.id === r.ingredientId);
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-2 p-2 rounded-xl bg-zinc-50 border border-zinc-200"
                        >
                          <select
                            value={r.ingredientId}
                            onChange={(e) =>
                              handleUpdateRecipeItem(idx, 'ingredientId', e.target.value)
                            }
                            className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 text-zinc-900"
                          >
                            {ingredients.map(ing => (
                              <option key={ing.id} value={ing.id}>
                                {ing.name} ({ing.unit})
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            value={r.qty}
                            onChange={(e) =>
                              handleUpdateRecipeItem(idx, 'qty', Number(e.target.value) || 0)
                            }
                            className="w-20 text-xs px-2 py-1.5 rounded-lg bg-white border border-zinc-200 text-zinc-900 font-bold text-center"
                          />
                          <span className="text-[11px] font-semibold text-zinc-500 w-10">
                            {selectedIng?.unit || 'satuan'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveRecipeItem(idx)}
                            className="p-1 rounded-md text-zinc-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 text-xs font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition flex items-center gap-2"
                >
                  <Check className="w-4 h-4" /> Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
