'use client';

import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  SlidersHorizontal, 
  Trash2, 
  X, 
  Check,
  FlaskConical
} from 'lucide-react';
import { useKodpen, formatRupiah } from '@/lib/KodpenContext';
import { Product } from '@/lib/types';

export default function KelolaBarangPage() {
  const { products, ingredients, handleSaveProduct, handleDeleteProduct, showToast } = useKodpen();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<any>({
    name: '',
    category: 'Kopi',
    price: 20000,
    image: '',
    active: true,
    recipe: [],
    initO1: 15,
    initO2: 10,
    initO3: 10
  });

  const handleOpenAdd = () => {
    setEditProduct({
      name: '',
      category: 'Kopi',
      price: 20000,
      image: '',
      active: true,
      recipe: [],
      initO1: 15,
      initO2: 10,
      initO3: 10
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod: Product) => {
    setEditProduct({
      id: prod.id,
      name: prod.name,
      category: prod.category,
      price: prod.price,
      image: prod.image,
      active: prod.active,
      recipe: prod.recipe || []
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
      showToast('Belum ada bahan baku terdaftar! Tambahkan di menu Stok Bahan Baku.', 'warning');
      return;
    }
    const defaultIng = ingredients[0];
    setEditProduct({
      ...editProduct,
      recipe: [...(editProduct.recipe || []), { ingredientId: defaultIng.id, qty: 15 }]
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

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="bg-[#0B0C0E] rounded-2xl border border-[#D4AF37]/20 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#D4AF37]/15 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-bold text-[#F3E5AB] text-base">Katalog Master Produk & Resep</h3>
            <p className="text-xs text-zinc-400">Kelola menu kopi, harga, foto, serta komposisi bahan baku (BOM)</p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-extrabold shadow-sm transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk Baru</span>
          </button>
        </div>

        {/* Content */}
        {products.length === 0 ? (
          <div className="p-16 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center mb-4">
              <Package className="w-8 h-8" />
            </div>
            <h4 className="font-bold text-[#F3E5AB] text-base mb-1">Belum Ada Menu / Produk</h4>
            <p className="text-xs text-zinc-400 max-w-sm mb-5">
              Katalog produk masih kosong. Klik tombol di bawah untuk menambahkan menu pertama Anda.
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-extrabold shadow-sm transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Tambah Produk Sekarang
            </button>
          </div>
        ) : (
          <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {products.map(prod => (
              <div key={prod.id} className="bg-[#121318] rounded-2xl border border-[#D4AF37]/20 overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="relative h-44 bg-[#07080A]">
                    <img
                      src={prod.image || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80'}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/80 border border-[#D4AF37]/30 text-[#F3E5AB] text-[11px] font-bold">
                      {prod.category}
                    </span>
                    <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                      prod.active ? 'bg-[#D4AF37] text-[#050505]' : 'bg-rose-600 text-white'
                    }`}>
                      {prod.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div>
                      <h4 className="font-bold text-zinc-100 text-sm leading-tight">{prod.name}</h4>
                      <p className="text-[#D4AF37] font-extrabold text-base mt-0.5">{formatRupiah(prod.price)}</p>
                    </div>

                    <div className="pt-2 border-t border-[#D4AF37]/15">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
                        <FlaskConical className="w-3 h-3 text-[#D4AF37]" /> KOMPOSISI BAHAN BAKU:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {prod.recipe && prod.recipe.length > 0 ? (
                          prod.recipe.map((r, idx) => {
                            const ing = ingredients.find(i => i.id === r.ingredientId);
                            return ing ? (
                              <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#F3E5AB] text-[11px] font-medium">
                                {ing.name}: <strong>{r.qty} {ing.unit}</strong>
                              </span>
                            ) : null;
                          })
                        ) : (
                          <span className="text-[11px] text-zinc-500 italic">Tidak terhubung ke bahan baku</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-[#D4AF37]/15 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(prod)}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#D4AF37]/15 hover:bg-[#D4AF37] text-[#F3E5AB] hover:text-[#050505] border border-[#D4AF37]/30 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Edit Produk & Resep</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(prod.id)}
                    className="p-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0D0E12] rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D4AF37]/30 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
              <h3 className="font-bold text-[#F3E5AB] text-base">
                {editProduct.id ? 'Edit Produk & Resep' : 'Tambah Produk Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-[#F3E5AB] hover:bg-[#D4AF37]/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Nama Produk:</label>
                <input
                  type="text"
                  value={editProduct.name}
                  onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                  placeholder="Contoh: Kopi Susu Gula Aren"
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Kategori:</label>
                  <select
                    value={editProduct.category}
                    onChange={(e) => setEditProduct({ ...editProduct, category: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  >
                    <option value="Kopi">Kopi</option>
                    <option value="Non-Kopi">Non-Kopi</option>
                    <option value="Makanan">Makanan</option>
                    <option value="Snack">Snack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F3E5AB] mb-1">Harga Jual (Rp):</label>
                  <input
                    type="number"
                    value={editProduct.price}
                    onChange={(e) => setEditProduct({ ...editProduct, price: Number(e.target.value) || 0 })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-[#F3E5AB] font-bold focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F3E5AB] mb-1">URL Foto Produk:</label>
                <input
                  type="text"
                  value={editProduct.image}
                  onChange={(e) => setEditProduct({ ...editProduct, image: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>

              {/* Recipe Ingredients BOM */}
              <div className="pt-2 border-t border-[#D4AF37]/15">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-[#F3E5AB] flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5 text-[#D4AF37]" />
                    Resep Bahan Baku (BOM Auto-Deduct):
                  </label>
                  <button
                    type="button"
                    onClick={handleAddRecipeItem}
                    className="text-[11px] font-bold text-[#D4AF37] hover:text-[#F3E5AB] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Tambah Bahan
                  </button>
                </div>

                <div className="space-y-2">
                  {(!editProduct.recipe || editProduct.recipe.length === 0) ? (
                    <p className="text-[11px] text-zinc-500 italic bg-[#07080A] p-3 rounded-xl border border-dashed border-[#D4AF37]/20 text-center">
                      Produk ini belum dikaitkan ke bahan baku.
                    </p>
                  ) : (
                    editProduct.recipe.map((r: any, idx: number) => {
                      const selectedIng = ingredients.find(i => i.id === r.ingredientId);
                      return (
                        <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-[#121318] border border-[#D4AF37]/20">
                          <select
                            value={r.ingredientId}
                            onChange={(e) => handleUpdateRecipeItem(idx, 'ingredientId', e.target.value)}
                            className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-[#060708] border border-[#D4AF37]/25 text-zinc-100"
                          >
                            {ingredients.map(ing => (
                              <option key={ing.id} value={ing.id}>{ing.name} ({ing.unit})</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            value={r.qty}
                            onChange={(e) => handleUpdateRecipeItem(idx, 'qty', Number(e.target.value) || 0)}
                            className="w-20 text-xs px-2 py-1.5 rounded-lg bg-[#060708] border border-[#D4AF37]/25 text-[#F3E5AB] font-bold text-center"
                          />
                          <span className="text-[11px] font-semibold text-zinc-400 w-10">
                            {selectedIng?.unit || 'satuan'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveRecipeItem(idx)}
                            className="p-1 rounded-md text-zinc-400 hover:text-rose-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#D4AF37]/15">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#141519] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] text-xs font-extrabold shadow-sm transition flex items-center gap-2"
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
