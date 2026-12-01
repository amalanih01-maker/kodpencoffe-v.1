'use client';

import React, { useState, useEffect } from 'react';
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
  Package,
  X,
  Store,
  LayoutDashboard,
  ShoppingBag,
  Receipt,
  LogOut,
  MapPin,
  Printer
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';

export default function TransaksiPage() {
  const { 
    currentUser,
    outlets,
    products, 
    stocks, 
    transactions,
    activeOutletId, 
    setActiveOutletId,
    cart, 
    addToCart, 
    updateCartQty, 
    removeFromCart, 
    clearCart,
    cartSubtotal,
    cartTax,
    cartTotal,
    handleProcessCheckout,
    setActiveReceiptTx,
    handleLogout
  } = useKodpen();

  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS' | 'Debit'>('Tunai');
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clockText, setClockText] = useState<string>('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const activeOutlet = outlets.find(o => o.id === activeOutletId) || outlets[0];

  const productCategories = products.map(p => p.category).filter(Boolean);
  const categories = ['Semua', ...Array.from(new Set(productCategories))];

  const filteredProducts = products.filter(p => {
    const matchesCat = categoryFilter === 'Semua' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch && p.active;
  });

  const outletStocks = stocks[activeOutletId] || {};
  const outletTransactions = transactions.filter(
    tx => (tx.outletId || (tx as any).outlet_id || 'OUTLET_1') === activeOutletId
  );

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
    <div className="min-h-screen bg-slate-50 flex flex-col animate-in fade-in duration-200">
      {/* TOP POS NAVBAR (MATCHING IMAGE 1) */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Brand + Active Outlet Badge + Live Clock */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-extrabold text-slate-900 text-sm sm:text-base tracking-tight">
                  Kodpen Coffee
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                  {activeOutlet?.name || 'Outlet 1 - Pusat'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                {clockText || 'Memuat waktu...'}
              </p>
            </div>
          </div>

          {/* Center: Mode Switcher (ONLY VISIBLE FOR SUPERADMIN) */}
          {isSuperadmin && (
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 transition"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard Superadmin</span>
              </Link>
              <span className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-200">
                <ShoppingBag className="w-4 h-4" />
                <span>Mode Kasir (POS)</span>
              </span>
            </div>
          )}

          {/* Right: Simulation (Superadmin), Riwayat Outlet, Profile & Keluar */}
          <div className="flex flex-wrap items-center gap-2.5">
            {isSuperadmin && (
              <select
                value={activeOutletId}
                onChange={(e) => setActiveOutletId(e.target.value)}
                className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
              >
                {outlets.map(o => (
                  <option key={o.id} value={o.id}>
                    Simulasi: {o.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Receipt className="w-3.5 h-3.5 text-indigo-600" />
              <span>Riwayat Outlet</span>
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="text-right">
                <p className="font-bold text-slate-900 text-xs leading-tight">
                  {currentUser?.name || 'Kasir'}
                </p>
                <p className="text-[10px] text-slate-400 font-semibold">
                  {isSuperadmin ? 'Superadmin (All Access)' : 'Kasir Outlet'}
                </p>
              </div>
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                {currentUser?.name?.charAt(0) || 'K'}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN 2-COLUMN POS WORKSPACE */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6 flex flex-col xl:flex-row gap-6">
        {/* LEFT: Search, Categories & Product Catalog */}
        <div className="flex-1 space-y-5 min-w-0">
          {/* Search + Active Outlet Badge + Category Pills */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama menu atau produk..."
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>

              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-700 text-xs font-medium whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Stok Aktif:</span>
                <strong className="font-bold">{activeOutlet?.name}</strong>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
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

          {/* Product Grid (4 columns on desktop like Image 1) */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1">
                {products.length === 0 ? 'Belum Ada Menu Kopi' : 'Menu Tidak Ditemukan'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mb-4">
                {products.length === 0
                  ? 'Katalog menu masih kosong. Superadmin dapat menambahkan menu melalui Dashboard Superadmin → Master Produk & Resep.'
                  : 'Tidak ada produk yang sesuai dengan pencarian atau kategori ini.'}
              </p>
              {products.length === 0 && isSuperadmin && (
                <Link
                  href="/kelola_barang"
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs inline-flex items-center gap-2 transition shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Tambah Menu Baru
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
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
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold">
                        {prod.category}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-white/95 text-slate-800 text-[10px] font-bold shadow-xs">
                        Stok: {currentStock}
                      </span>
                    </div>

                    <div className="p-3.5 flex flex-col justify-between flex-1 gap-2">
                      <h4 className="font-bold text-slate-900 text-xs line-clamp-2 group-hover:text-indigo-600 transition">
                        {prod.name}
                      </h4>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-indigo-600 font-extrabold text-sm">
                          {formatRupiah(prod.price)}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod);
                          }}
                          className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition font-bold"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: Keranjang Pesanan Panel */}
        <div className="w-full xl:w-[360px] shrink-0">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between space-y-5 sticky top-24">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Keranjang Pesanan</h3>
                </div>
                <button
                  type="button"
                  onClick={clearCart}
                  disabled={cart.length === 0}
                  className="text-xs font-semibold text-rose-500 hover:text-rose-700 transition disabled:opacity-40"
                >
                  Kosongkan
                </button>
              </div>

              {/* Cart Items List */}
              <div className="mt-4 space-y-3 max-h-80 overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <div className="py-12 text-center text-slate-400">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto mb-3 flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500">Keranjang masih kosong</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Klik produk di katalog untuk menambahkan
                    </p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="overflow-hidden">
                        <p className="font-bold text-slate-800 text-xs truncate max-w-[140px]">
                          {item.name}
                        </p>
                        <p className="text-indigo-600 font-extrabold text-[11px]">
                          {formatRupiah(item.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, -1)}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-bold text-xs text-slate-900">
                          {item.qty}
                        </span>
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
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800">{formatRupiah(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>PPN (10%)</span>
                  <span className="font-semibold text-slate-800">{formatRupiah(cartTax)}</span>
                </div>
                <div className="flex justify-between items-center font-extrabold text-sm pt-2 border-t border-slate-100">
                  <span className="text-slate-900">Total Tagihan</span>
                  <span className="text-indigo-600 text-base">{formatRupiah(cartTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleOpenCheckout}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                  cart.length === 0
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Proses Pembayaran</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* CHECKOUT MODAL */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Pembayaran Kasir</h3>
                <p className="text-xs text-slate-500">
                  Total Tagihan: <strong className="text-indigo-600">{formatRupiah(cartTotal)}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {[
                { id: 'Tunai', label: 'Tunai', icon: Banknote },
                { id: 'QRIS', label: 'QRIS', icon: QrCode },
                { id: 'Debit', label: 'Debit', icon: CreditCard }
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

      {/* RIWAYAT OUTLET MODAL (KHUSUS OUTLET AKTIF) */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  Riwayat Struk • {activeOutlet?.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Daftar transaksi terbaru di cabang ini
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 overflow-y-auto flex-1">
              {outletTransactions.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Belum ada transaksi di {activeOutlet?.name}.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200">
                      <th className="py-2.5 px-3">ID TRANSAKSI</th>
                      <th className="py-2.5 px-3">WAKTU</th>
                      <th className="py-2.5 px-3">KASIR</th>
                      <th className="py-2.5 px-3 text-right">TOTAL</th>
                      <th className="py-2.5 px-3 text-center">STRUK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {outletTransactions.map(tx => (
                      <tr key={tx.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{tx.id}</td>
                        <td className="py-2.5 px-3 text-slate-500">{formatDateTime(tx.timestamp)}</td>
                        <td className="py-2.5 px-3 text-slate-600">{tx.cashierName || (tx as any).cashier_name}</td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-indigo-600">
                          {formatRupiah(tx.total)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setIsHistoryOpen(false);
                              setActiveReceiptTx(tx);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-[11px] inline-flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3" /> Cetak
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
