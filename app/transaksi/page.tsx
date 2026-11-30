'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Banknote, 
  QrCode, 
  CreditCard, 
  Coffee, 
  ArrowRight,
  Package,
  X
} from 'lucide-react';
import { useKodpen, formatRupiah } from '@/lib/KodpenContext';

export default function TransaksiPage() {
  const { 
    products, 
    stocks, 
    activeOutletId, 
    cart, 
    addToCart, 
    updateCartQty, 
    removeFromCart, 
    clearCart,
    cartSubtotal,
    cartTax,
    cartTotal,
    handleProcessCheckout
  } = useKodpen();

  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS' | 'Debit'>('Tunai');
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const categories = ['Semua', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(p => {
    const matchesCat = categoryFilter === 'Semua' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch && p.active;
  });

  const outletStocks = stocks[activeOutletId] || {};

  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    setCashReceived(cartTotal);
    setIsCheckoutOpen(true);
  };

  const handleExecuteCheckout = async () => {
    setIsProcessing(true);
    try {
      const res = await handleProcessCheckout(paymentMethod, cashReceived);
      if (res) {
        setIsCheckoutOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const change = Math.max(0, cashReceived - cartTotal);

  return (
    <div className="flex flex-col xl:flex-row gap-6 animate-in fade-in duration-200">
      {/* LEFT: Product Catalog */}
      <div className="flex-1 space-y-5">
        {/* Search & Categories */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kopi, minuman, atau makanan..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  categoryFilter === cat
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-slate-800 text-base mb-1">
              {products.length === 0 ? 'Belum Ada Menu Kopi' : 'Tidak Ditemukan'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mb-5">
              {products.length === 0
                ? 'Katalog menu masih kosong. Silakan tambahkan produk baru di menu Master Produk & Resep.'
                : 'Tidak ada produk yang sesuai dengan pencarian atau kategori ini.'}
            </p>
            {products.length === 0 && (
              <Link
                href="/kelola_barang"
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs inline-flex items-center gap-2 transition shadow-sm"
              >
                <Plus className="w-4 h-4" /> Tambah Menu Baru
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 gap-4">
            {filteredProducts.map(prod => {
              const currentStock = outletStocks[prod.id] ?? 0;
              return (
                <div
                  key={prod.id}
                  onClick={() => addToCart(prod)}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md hover:border-indigo-300 transition cursor-pointer flex flex-col justify-between group"
                >
                  <div className="relative h-36 bg-slate-100 overflow-hidden">
                    <img
                      src={prod.image || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80'}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                      {prod.category}
                    </span>
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-white/90 text-slate-700 text-[10px] font-bold shadow-xs">
                      Stok: {currentStock}
                    </span>
                  </div>

                  <div className="p-3.5 space-y-1">
                    <h4 className="font-bold text-slate-900 text-xs line-clamp-1 group-hover:text-indigo-600 transition">
                      {prod.name}
                    </h4>
                    <p className="text-indigo-600 font-extrabold text-sm">
                      {formatRupiah(prod.price)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT: Cart Panel */}
      <div className="w-full xl:w-96 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col justify-between space-y-5 h-fit sticky top-20">
        <div>
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-sm">Pesanan Kasir</h3>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 transition"
              >
                Hapus Semua
              </button>
            )}
          </div>

          {/* Cart Items List */}
          <div className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <Coffee className="w-10 h-10 mx-auto mb-2 opacity-40 text-indigo-500" />
                <p className="text-xs font-semibold">Keranjang masih kosong</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Pilih menu di sebelah kiri untuk memesan</p>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.productId} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="overflow-hidden">
                    <p className="font-bold text-slate-800 text-xs truncate max-w-[140px]">{item.name}</p>
                    <p className="text-indigo-600 font-extrabold text-[11px]">{formatRupiah(item.price)}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, -1)}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-bold text-xs text-slate-900">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, 1)}
                      className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 transition ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Summary & Checkout Button */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-800">{formatRupiah(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>PPN (10%):</span>
              <span className="font-semibold text-slate-800">{formatRupiah(cartTax)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-sm pt-2 border-t border-slate-100">
              <span className="text-slate-900">Total Pembayaran:</span>
              <span className="text-indigo-600">{formatRupiah(cartTotal)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleOpenCheckout}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm shadow-indigo-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Bayar Sekarang ({formatRupiah(cartTotal)})</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CHECKOUT MODAL */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Pembayaran Kasir</h3>
                <p className="text-xs text-slate-500">Total Tagihan: <strong className="text-indigo-600">{formatRupiah(cartTotal)}</strong></p>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'Tunai', label: 'Tunai', icon: Banknote },
                { id: 'QRIS', label: 'QRIS', icon: QrCode },
                { id: 'Debit', label: 'Debit', icon: CreditCard },
              ].map(m => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-700 font-bold shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600 font-medium'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Cash Input */}
            {paymentMethod === 'Tunai' && (
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <label className="block text-xs font-bold text-slate-700">Nominal Uang Diterima:</label>
                <input
                  type="number"
                  value={cashReceived || ''}
                  onChange={(e) => setCashReceived(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 text-sm font-extrabold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex flex-wrap gap-1.5">
                  {[cartTotal, 20000, 50000, 100000].map((amt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCashReceived(amt)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-[11px] hover:bg-slate-100 transition"
                    >
                      {amt === cartTotal ? 'Uang Pas' : formatRupiah(amt)}
                    </button>
                  ))}
                </div>

                <div className="flex justify-between pt-2 border-t border-slate-200 text-xs font-bold">
                  <span className="text-slate-600">Kembalian:</span>
                  <span className={change >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                    {formatRupiah(change)}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isProcessing || (paymentMethod === 'Tunai' && cashReceived < cartTotal)}
                onClick={handleExecuteCheckout}
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
              >
                <span>{isProcessing ? 'Memproses...' : 'Selesaikan Transaksi'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
