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
  Package,
  X,
  ShoppingBag,
  MapPin,
  Printer,
  BookmarkPlus,
  ClipboardList,
  User as UserIcon,
  Hash
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';
import PosNavbar from '@/app/components/PosNavbar';

export default function TransaksiPage() {
  const { 
    currentUser,
    outlets,
    products, 
    stocks, 
    transactions,
    draftOrders,
    activeDraftId,
    customerName,
    setCustomerName,
    tableNumber,
    setTableNumber,
    handleSaveDraftOrder,
    handleLoadDraftOrder,
    handleDeleteDraftOrder,
    activeOutletId, 
    cart, 
    addToCart, 
    updateCartQty, 
    removeFromCart, 
    clearCart,
    cartSubtotal,
    cartTotal,
    handleProcessCheckout,
    setActiveReceiptTx
  } = useKodpen();

  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS'>('Tunai');
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const posOutletId =
    !isSuperadmin && currentUser?.outlet_id
      ? currentUser.outlet_id
      : activeOutletId === 'ALL'
        ? outlets[0]?.id || 'OUTLET_1'
        : activeOutletId;
  const activeOutlet = outlets.find(o => o.id === posOutletId) || outlets[0];

  const productCategories = products.map(p => p.category).filter(Boolean);
  const categories = ['Semua', ...Array.from(new Set(productCategories))];

  const filteredProducts = products.filter(p => {
    const matchesCat = categoryFilter === 'Semua' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch && p.active;
  });

  const outletStocks = stocks[posOutletId] || {};
  const outletTransactions = transactions.filter(
    tx => (tx.outletId || (tx as any).outlet_id || 'OUTLET_1') === posOutletId
  );
  const outletDrafts = draftOrders.filter(d => d.outletId === posOutletId);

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
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col animate-in fade-in duration-200">
      <PosNavbar
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenDrafts={() => setIsDraftModalOpen(true)}
      />

      {/* MAIN 2-COLUMN POS WORKSPACE (KERANJANG TETAP DI KANAN) */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6 flex flex-col sm:flex-row items-start gap-5 lg:gap-6">
        {/* LEFT: Search, Categories & Product Catalog */}
        <div className="flex-1 space-y-5 min-w-0">
          {/* Search + Active Outlet Badge + Category Pills */}
          <div className="bg-[#0B0C0E] p-4 rounded-2xl border border-[#D4AF37]/20 space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama menu atau produk..."
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition"
                />
              </div>

              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#F3E5AB] text-xs font-medium whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                <span>Stok Aktif:</span>
                <strong className="font-bold text-[#D4AF37]">{activeOutlet?.name}</strong>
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
                      ? 'bg-[#D4AF37] text-[#050505] font-bold shadow-xs'
                      : 'bg-[#141519] text-zinc-300 border border-[#D4AF37]/15 hover:bg-[#D4AF37]/15 hover:text-[#F3E5AB]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid (4 columns on desktop) */}
          {filteredProducts.length === 0 ? (
            <div className="bg-[#0B0C0E] rounded-2xl border border-[#D4AF37]/20 p-12 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center mb-4">
                <Package className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-[#F3E5AB] text-base mb-1">
                {products.length === 0 ? 'Belum Ada Menu Kopi' : 'Menu Tidak Ditemukan'}
              </h3>
              <p className="text-xs text-zinc-400 max-w-sm mb-4">
                {products.length === 0
                  ? 'Katalog menu masih kosong. Superadmin dapat menambahkan menu melalui Dashboard Superadmin → Master Produk & Resep.'
                  : 'Tidak ada produk yang sesuai dengan pencarian atau kategori ini.'}
              </p>
              {products.length === 0 && isSuperadmin && (
                <Link
                  href="/kelola_barang"
                  className="px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] font-bold text-xs inline-flex items-center gap-2 transition shadow-sm"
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
                    className="bg-[#0B0C0E] rounded-2xl border border-[#D4AF37]/20 overflow-hidden hover:border-[#D4AF37] hover:shadow-lg hover:shadow-[#D4AF37]/10 transition cursor-pointer flex flex-col justify-between group"
                  >
                    <div className="relative h-36 bg-[#141519] overflow-hidden">
                      <img
                        src={prod.image || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80'}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/80 border border-[#D4AF37]/30 text-[#F3E5AB] text-[10px] font-bold">
                        {prod.category}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-[#050505]/90 border border-[#D4AF37]/40 text-[#F3E5AB] text-[10px] font-bold">
                        Stok: {currentStock}
                      </span>
                    </div>

                    <div className="p-3.5 flex flex-col justify-between flex-1 gap-2">
                      <h4 className="font-bold text-zinc-100 text-xs line-clamp-2 group-hover:text-[#F3E5AB] transition">
                        {prod.name}
                      </h4>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-[#D4AF37] font-extrabold text-sm">
                          {formatRupiah(prod.price)}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod);
                          }}
                          className="w-7 h-7 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#F3E5AB] group-hover:bg-[#D4AF37] group-hover:text-[#050505] flex items-center justify-center transition font-bold"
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

        {/* RIGHT: Keranjang Pesanan + Draft Pesanan + Proses Pembayaran (TETAP DI KANAN) */}
        <div className="w-full sm:w-[320px] md:w-[350px] lg:w-[385px] shrink-0">
          <div className="bg-[#0B0C0E] rounded-2xl border border-[#D4AF37]/25 p-5 flex flex-col justify-between space-y-4 sticky top-24">
            {/* Header Keranjang */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-bold text-[#F3E5AB] text-sm">Keranjang Pesanan</h3>
                </div>
                <button
                  type="button"
                  onClick={clearCart}
                  disabled={cart.length === 0 && !customerName && !tableNumber}
                  className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition disabled:opacity-40"
                >
                  Kosongkan
                </button>
              </div>

              {activeDraftId && (
                <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#F3E5AB] text-[11px] font-semibold flex items-center justify-between">
                  <span>Draft Aktif: {customerName} (Meja {tableNumber})</span>
                </div>
              )}

              {/* Cart Items List */}
              <div className="mt-3 space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <div className="py-8 text-center text-zinc-400">
                    <div className="w-11 h-11 rounded-2xl bg-[#141519] border border-[#D4AF37]/20 text-[#D4AF37] mx-auto mb-2.5 flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-zinc-300">Keranjang masih kosong</p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Klik menu di katalog atau pilih Draft Pesanan
                    </p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#121318] border border-[#D4AF37]/15"
                    >
                      <div className="overflow-hidden">
                        <p className="font-bold text-zinc-100 text-xs truncate max-w-[140px]">
                          {item.name}
                        </p>
                        <p className="text-[#D4AF37] font-extrabold text-[11px]">
                          {formatRupiah(item.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, -1)}
                          className="w-6 h-6 rounded-lg bg-[#0B0C0E] border border-[#D4AF37]/30 flex items-center justify-center text-[#F3E5AB] hover:bg-[#D4AF37]/15 transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-bold text-xs text-zinc-100">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, 1)}
                          className="w-6 h-6 rounded-lg bg-[#0B0C0E] border border-[#D4AF37]/30 flex items-center justify-center text-[#F3E5AB] hover:bg-[#D4AF37]/15 transition"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          className="p-1 rounded-lg text-zinc-400 hover:text-rose-400 transition ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* INPUT PELANGGAN & SIMPAN DRAFT (DI ATAS PEMBAYARAN) */}
            <div className="pt-3 border-t border-[#D4AF37]/15 space-y-2.5">
              <div className="grid grid-cols-5 gap-2">
                <div className="col-span-3 relative">
                  <UserIcon className="w-3.5 h-3.5 text-[#D4AF37] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama Pelanggan"
                    className="w-full pl-8 pr-2.5 py-2 text-[11px] rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>
                <div className="col-span-2 relative">
                  <Hash className="w-3.5 h-3.5 text-[#D4AF37] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="No. Meja"
                    className="w-full pl-7 pr-2.5 py-2 text-[11px] rounded-xl bg-[#060708] border border-[#D4AF37]/25 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => handleSaveDraftOrder()}
                className="w-full py-2.5 px-3 rounded-xl bg-[#141519] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F3E5AB] font-bold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <BookmarkPlus className="w-4 h-4 text-[#D4AF37]" />
                <span>{activeDraftId ? 'Perbarui Draft Pesanan' : 'Simpan ke Draft Pesanan'}</span>
              </button>
            </div>

            {/* Summary & Checkout Button */}
            <div className="pt-3 border-t border-[#D4AF37]/15 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span className="font-semibold text-zinc-200">{formatRupiah(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between items-center font-extrabold text-sm pt-2 border-t border-[#D4AF37]/15">
                  <span className="text-zinc-100">Total Tagihan</span>
                  <span className="text-[#D4AF37] text-base">{formatRupiah(cartTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleOpenCheckout}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition ${
                  cart.length === 0
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    : 'bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] shadow-sm shadow-[#D4AF37]/25'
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0D0E12] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#D4AF37]/30 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
              <div>
                <h3 className="font-bold text-[#F3E5AB] text-base">Pembayaran Kasir</h3>
                <p className="text-xs text-zinc-400">
                  Total Tagihan: <strong className="text-[#D4AF37]">{formatRupiah(cartTotal)}</strong>
                  {customerName && ` • ${customerName}`}
                  {tableNumber && ` (Meja ${tableNumber})`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-[#F3E5AB] hover:bg-[#D4AF37]/10 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'Tunai', label: 'Tunai', icon: Banknote },
                { id: 'QRIS', label: 'QRIS', icon: QrCode }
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
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3E5AB] font-bold shadow-xs'
                        : 'border-[#D4AF37]/20 bg-[#141519] hover:bg-[#D4AF37]/10 text-zinc-300 font-medium'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-[#D4AF37]" />
                    <span className="text-xs">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'Tunai' && (
              <div className="space-y-3 bg-[#07080A] p-4 rounded-xl border border-[#D4AF37]/20">
                <label className="block text-xs font-bold text-[#F3E5AB]">Nominal Uang Diterima:</label>
                <input
                  type="number"
                  value={cashReceived || ''}
                  onChange={(e) => setCashReceived(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 text-sm font-extrabold rounded-xl bg-[#0D0E12] border border-[#D4AF37]/30 text-[#F3E5AB] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />

                <div className="flex flex-wrap gap-1.5">
                  {[cartTotal, 20000, 50000, 100000].map((amt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCashReceived(amt)}
                      className="px-2.5 py-1 rounded-lg bg-[#141519] border border-[#D4AF37]/25 text-[#F3E5AB] font-semibold text-[11px] hover:bg-[#D4AF37]/15 transition"
                    >
                      {amt === cartTotal ? 'Uang Pas' : formatRupiah(amt)}
                    </button>
                  ))}
                </div>

                <div className="flex justify-between pt-2 border-t border-[#D4AF37]/15 text-xs font-bold">
                  <span className="text-zinc-400">Kembalian:</span>
                  <span className={change >= 0 ? 'text-[#D4AF37]' : 'text-rose-400'}>
                    {formatRupiah(change)}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#141519] hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isProcessing || (paymentMethod === 'Tunai' && cashReceived < cartTotal)}
                onClick={handleExecuteCheckout}
                className="flex-1 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] font-extrabold text-xs flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
              >
                <span>{isProcessing ? 'Memproses...' : 'Selesaikan Transaksi'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DRAFT PESANAN MODAL (DARI NAVBAR DI SAMPING RIWAYAT OUTLET) */}
      {isDraftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0D0E12] rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#D4AF37]/30 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#F3E5AB] text-base">
                    Draft Pesanan • {activeOutlet?.name}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Pilih draft pesanan untuk dimasukkan ke Keranjang Pesanan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDraftModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:bg-[#D4AF37]/10 hover:text-[#F3E5AB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 overflow-y-auto flex-1">
              {outletDrafts.length === 0 ? (
                <div className="py-12 text-center text-zinc-400 text-xs">
                  Belum ada draft pesanan tersimpan di {activeOutlet?.name}.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#07080A] text-[11px] font-bold uppercase text-[#D4AF37] border-b border-[#D4AF37]/20">
                      <th className="py-2.5 px-3">NAMA PELANGGAN</th>
                      <th className="py-2.5 px-3">NO. MEJA</th>
                      <th className="py-2.5 px-3">PESANAN</th>
                      <th className="py-2.5 px-3 text-right">TOTAL PEMBAYARAN</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4AF37]/10">
                    {outletDrafts.map(draft => (
                      <tr key={draft.id} className="hover:bg-[#D4AF37]/5">
                        <td className="py-3 px-3 font-bold text-[#F3E5AB]">{draft.customerName}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-md bg-[#D4AF37]/20 text-[#F3E5AB] text-[11px] font-bold">
                            Meja {draft.tableNumber}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-zinc-300">
                          {draft.items.map(i => `${i.name} (${i.qty}x)`).join(', ')}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-[#D4AF37]">
                          {formatRupiah(draft.total)}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                handleLoadDraftOrder(draft.id);
                                setIsDraftModalOpen(false);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#050505] font-extrabold text-[11px] transition"
                            >
                              Ke Keranjang
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDraftOrder(draft.id)}
                              className="p-1.5 rounded-lg bg-rose-950/50 text-rose-400 hover:bg-rose-900/60 border border-rose-500/30 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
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

      {/* RIWAYAT OUTLET MODAL (KHUSUS OUTLET AKTIF) */}
      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#0D0E12] rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#D4AF37]/30 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/15">
              <div>
                <h3 className="font-bold text-[#F3E5AB] text-base">
                  Riwayat Struk • {activeOutlet?.name}
                </h3>
                <p className="text-xs text-zinc-400">
                  Daftar transaksi terbaru di cabang ini
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:bg-[#D4AF37]/10 hover:text-[#F3E5AB]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 overflow-y-auto flex-1">
              {outletTransactions.length === 0 ? (
                <div className="py-12 text-center text-zinc-400 text-xs">
                  Belum ada transaksi di {activeOutlet?.name}.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#07080A] text-[11px] font-bold uppercase text-[#D4AF37] border-b border-[#D4AF37]/20">
                      <th className="py-2.5 px-3">ID TRANSAKSI</th>
                      <th className="py-2.5 px-3">WAKTU</th>
                      <th className="py-2.5 px-3">PELANGGAN / MEJA</th>
                      <th className="py-2.5 px-3">KASIR</th>
                      <th className="py-2.5 px-3 text-right">TOTAL</th>
                      <th className="py-2.5 px-3 text-center">STRUK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4AF37]/10">
                    {outletTransactions.map(tx => {
                      const custName = tx.customerName || (tx as any).customer_name;
                      const tblNum = tx.tableNumber || (tx as any).table_number;
                      return (
                      <tr key={tx.id} className="hover:bg-[#D4AF37]/5">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#F3E5AB]">{tx.id}</td>
                        <td className="py-2.5 px-3 text-zinc-400">{formatDateTime(tx.timestamp || '')}</td>
                        <td className="py-2.5 px-3">
                          {custName || tblNum ? (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-[#F3E5AB]">{custName || 'Pelanggan'}</span>
                              {tblNum && (
                                <span className="px-1.5 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[10px] font-bold text-[#F3E5AB]">
                                  Meja {tblNum}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-zinc-500">-</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-zinc-200">{tx.cashierName || (tx as any).cashier_name}</td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-[#D4AF37]">
                          {formatRupiah(tx.total)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setIsHistoryOpen(false);
                              setActiveReceiptTx(tx);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37] text-[#F3E5AB] hover:text-[#050505] border border-[#D4AF37]/30 font-semibold text-[11px] inline-flex items-center gap-1 transition"
                          >
                            <Printer className="w-3 h-3" /> Cetak
                          </button>
                        </td>
                      </tr>
                      );
                    })}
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
