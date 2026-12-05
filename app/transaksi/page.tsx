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
  Hash,
  Gift,
  ChevronDown,
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';
import PosNavbar from '@/app/components/PosNavbar';
import QrTableModal from '@/app/components/QrTableModal';

export default function TransaksiPage() {
  const {
    currentUser,
    outlets,
    products,
    stocks,
    transactions,
    customers,
    activeLoyaltyCustomer,
    claimFreeAmericanoToCart,
    draftOrders,
    activeDraftId,
    customerName,
    setCustomerName,
    tableNumber,
    setTableNumber,
    handleSaveDraftOrder,
    refreshDraftOrdersLightweight,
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
    setActiveReceiptTx,
  } = useKodpen();

  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS'>('Tunai');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [cashReceived, setCashReceived] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);

  const matchingCustomers = customers
    .filter(c =>
      !customerName.trim() ||
      c.name.toLowerCase().includes(customerName.toLowerCase().trim())
    )
    .slice(0, 6);

  const isSuperadmin = currentUser?.role === 'SUPERADMIN';
  const posOutletId =
    !isSuperadmin && currentUser?.outlet_id
      ? currentUser.outlet_id
      : activeOutletId === 'ALL'
      ? outlets[0]?.id || 'OUTLET_1'
      : activeOutletId;
  const activeOutlet = outlets.find(o => o.id === posOutletId) || outlets[0];

  const outletProducts = products.filter(p => {
    const matchesOutlet =
      !p.outletIds ||
      p.outletIds.length === 0 ||
      p.outletIds.includes('ALL') ||
      p.outletIds.includes(posOutletId);
    return matchesOutlet && p.active;
  });

  const productCategories = outletProducts.map(p => p.category).filter(Boolean);
  const categories = ['Semua', ...Array.from(new Set(productCategories))];

  const filteredProducts = outletProducts.filter(p => {
    const matchesCat = categoryFilter === 'Semua' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const outletStocks = stocks[posOutletId] || {};
  const outletTransactions = transactions.filter(
    tx => (tx.outletId || (tx as any).outlet_id || 'OUTLET_1') === posOutletId
  );
  const outletDrafts = draftOrders.filter(d => d.outletId === posOutletId);

  const safeDiscount = Math.max(0, Math.min(cartTotal, Number(discountAmount) || 0));
  const finalTotal = Math.max(0, cartTotal - safeDiscount);

  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    setDiscountAmount(0);
    setCashReceived(cartTotal);
    setIsCheckoutOpen(true);
  };

  const handleDiscountChange = (val: number) => {
    const clamped = Math.max(0, Math.min(cartTotal, val || 0));
    const prevFinal = Math.max(0, cartTotal - safeDiscount);
    const nextFinal = Math.max(0, cartTotal - clamped);
    setDiscountAmount(clamped);
    if (cashReceived === prevFinal) {
      setCashReceived(nextFinal);
    }
  };

  const handleExecuteCheckout = async () => {
    setIsProcessing(true);
    try {
      const res = await handleProcessCheckout(paymentMethod, cashReceived, safeDiscount);
      if (res) {
        setIsCheckoutOpen(false);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const change = Math.max(0, cashReceived - finalTotal);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col animate-in fade-in duration-200">
      <PosNavbar
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenDrafts={() => {
          setIsDraftModalOpen(true);
          refreshDraftOrdersLightweight(false);
        }}
      />

      {/* MAIN 2-COLUMN POS WORKSPACE (KERANJANG TETAP DI KANAN) */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 sm:p-6 flex flex-col sm:flex-row items-start gap-5 lg:gap-6">
        {/* LEFT: Search, Categories & Product Catalog */}
        <div className="flex-1 space-y-5 min-w-0">
          {/* Search + Active Outlet Badge + Category Pills */}
          <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama menu atau produk..."
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition"
                />
              </div>

              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-medium whitespace-nowrap">
                <MapPin className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                <span>Stok Aktif:</span>
                <strong className="font-bold text-zinc-900">{activeOutlet?.name}</strong>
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
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-zinc-100 text-zinc-600 border border-zinc-200 hover:bg-zinc-200/70 hover:text-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Product Grid (4 columns on desktop) */}
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-12 text-center flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-zinc-100 border border-zinc-200 text-zinc-500 flex items-center justify-center mb-4">
                <Package className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-zinc-900 text-base mb-1">
                {products.length === 0 ? 'Belum Ada Menu Kopi' : 'Menu Tidak Ditemukan'}
              </h3>
              <p className="text-xs text-zinc-500 max-w-sm mb-4">
                {products.length === 0
                  ? 'Katalog menu masih kosong. Superadmin dapat menambahkan menu melalui Dashboard Superadmin → Master Produk & Resep.'
                  : 'Tidak ada produk yang sesuai dengan pencarian atau kategori ini.'}
              </p>
              {products.length === 0 && isSuperadmin && (
                <Link
                  href="/kelola_barang"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs inline-flex items-center gap-2 transition shadow-xs"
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
                    className="bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:border-emerald-400 hover:shadow-sm transition cursor-pointer flex flex-col justify-between group"
                  >
                    <div className="relative h-36 bg-zinc-100 overflow-hidden">
                      <img
                        src={
                          prod.image ||
                          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80'
                        }
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-white/90 border border-zinc-200 text-zinc-800 text-[10px] font-bold">
                        {prod.category}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-lg bg-emerald-600/90 text-white text-[10px] font-bold">
                        Stok: {currentStock}
                      </span>
                    </div>

                    <div className="p-3.5 flex flex-col justify-between flex-1 gap-2">
                      <h4 className="font-bold text-zinc-900 text-xs line-clamp-2">
                        {prod.name}
                      </h4>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-zinc-900 font-black text-sm">
                          {formatRupiah(prod.price)}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(prod);
                          }}
                          className="w-7 h-7 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-800 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition font-bold"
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
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-5 flex flex-col justify-between space-y-4 sticky top-24">
            {/* Header Keranjang */}
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-zinc-700" />
                  <h3 className="font-bold text-zinc-900 text-sm">Keranjang Pesanan</h3>
                </div>
                <button
                  type="button"
                  onClick={clearCart}
                  disabled={cart.length === 0 && !customerName && !tableNumber}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition disabled:opacity-40"
                >
                  Kosongkan
                </button>
              </div>

              {activeDraftId && (
                <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-800 text-[11px] font-semibold flex items-center justify-between">
                  <span>
                    Draft Aktif: {customerName} (Meja {tableNumber})
                  </span>
                </div>
              )}

              {/* Cart Items List */}
              <div className="mt-3 space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <div className="py-8 text-center text-zinc-400">
                    <div className="w-11 h-11 rounded-2xl bg-zinc-100 border border-zinc-200 text-zinc-500 mx-auto mb-2.5 flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-zinc-700">
                      Keranjang masih kosong
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Klik menu di katalog atau pilih Draft Pesanan
                    </p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div
                      key={`${item.productId}-${item.isReward ? 'reward' : 'paid'}`}
                      className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border ${
                        item.isReward
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-zinc-50 border-zinc-200'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-zinc-900 text-xs truncate max-w-[140px]">
                            {item.name}
                          </p>
                          {item.isReward && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-bold shrink-0">
                              GRATIS
                            </span>
                          )}
                        </div>
                        <p className={`font-semibold text-[11px] ${item.isReward ? 'text-emerald-700' : 'text-zinc-600'}`}>
                          {item.isReward ? 'Rp 0 (Bonus Ke-10)' : formatRupiah(item.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, -1, Boolean(item.isReward))}
                          className="w-6 h-6 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-bold text-xs text-zinc-900">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          disabled={Boolean(item.isReward)}
                          onClick={() => updateCartQty(item.productId, 1, Boolean(item.isReward))}
                          className="w-6 h-6 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-zinc-100 transition disabled:opacity-40"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, Boolean(item.isReward))}
                          className="p-1 rounded-lg text-zinc-400 hover:text-rose-600 transition ml-1"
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
            <div className="pt-3 border-t border-zinc-100 space-y-2.5">
              <div className="grid grid-cols-5 gap-2">
                <div className="col-span-3 relative">
                  <UserIcon className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 z-10" />
                  <input
                    type="text"
                    value={customerName}
                    onFocus={() => setShowCustomerSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowCustomerSuggestions(false), 160)}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setShowCustomerSuggestions(true);
                    }}
                    placeholder="Nama Pelanggan"
                    className="w-full pl-8 pr-7 py-2 text-[11px] rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600/20"
                  />
                  {customers.length > 0 && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setShowCustomerSuggestions(prev => !prev);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                      title="Pilih dari Daftar Pelanggan"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {showCustomerSuggestions && matchingCustomers.length > 0 && (
                    <div className="absolute left-0 right-0 bottom-full mb-1 bg-white rounded-xl border border-zinc-200 shadow-lg z-30 max-h-44 overflow-y-auto divide-y divide-zinc-100">
                      {matchingCustomers.map(cust => {
                        const ready = cust.purchaseCount >= 9;
                        return (
                          <button
                            key={cust.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setCustomerName(cust.name);
                              setShowCustomerSuggestions(false);
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-zinc-50 flex items-center justify-between gap-2 text-[11px]"
                          >
                            <span className="font-semibold text-zinc-900 truncate">
                              {cust.name}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded font-bold text-[10px] shrink-0 ${
                                ready
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-zinc-100 text-zinc-600'
                              }`}
                            >
                              {ready ? '9/9 GRATIS!' : `${cust.purchaseCount}/9`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="col-span-2 relative">
                  <Hash className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="No. Meja"
                    className="w-full pl-7 pr-2.5 py-2 text-[11px] rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-600/20"
                  />
                </div>
              </div>

              {/* Status Loyalty Pelanggan */}
              {customerName.trim() && (
                activeLoyaltyCustomer ? (
                  activeLoyaltyCustomer.purchaseCount >= 9 ? (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 text-emerald-800 font-semibold min-w-0">
                        <Gift className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          Sudah beli 9x! Ke-10 Gratis Kopi Americano
                        </span>
                      </div>
                      {cart.length === 0 && (
                        <button
                          type="button"
                          onClick={claimFreeAmericanoToCart}
                          className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold shrink-0 transition"
                        >
                          Klaim
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="px-2.5 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-[10px] text-zinc-600">
                      <span>Loyalty {activeLoyaltyCustomer.name}:</span>
                      <span className="font-bold text-emerald-700">
                        {activeLoyaltyCustomer.purchaseCount} / 9 beli (kurang {9 - activeLoyaltyCustomer.purchaseCount}x lagi)
                      </span>
                    </div>
                  )
                ) : (
                  <div className="px-2.5 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 text-[10px] text-zinc-500">
                    Pelanggan baru • otomatis masuk Daftar Pelanggan (1 / 9)
                  </div>
                )
              )}

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => handleSaveDraftOrder()}
                className="w-full py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <BookmarkPlus className="w-4 h-4 text-zinc-700" />
                <span>
                  {activeDraftId ? 'Perbarui Draft Pesanan' : 'Simpan ke Draft Pesanan'}
                </span>
              </button>
            </div>

            {/* Summary & Checkout Button */}
            <div className="pt-3 border-t border-zinc-100 space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-zinc-800">
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between items-center font-bold text-sm pt-2 border-t border-zinc-100">
                  <span className="text-zinc-900">Total Tagihan</span>
                  <span className="text-zinc-900 text-base font-black">
                    {formatRupiah(cartTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleOpenCheckout}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition ${
                  cart.length === 0
                    ? 'bg-zinc-100 text-zinc-400 border border-zinc-200 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Proses Pembayaran</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* CHECKOUT MODAL (COMPACT) */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-4 shadow-xl border border-zinc-200 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-sm">Pembayaran Kasir</h3>
                <p className="text-[11px] text-zinc-500">
                  Tagihan:{' '}
                  <strong className="text-emerald-700">{formatRupiah(finalTotal)}</strong>
                  {safeDiscount > 0 && (
                    <span className="ml-1 text-[10px] line-through text-zinc-400">
                      {formatRupiah(cartTotal)}
                    </span>
                  )}
                  {customerName && ` • ${customerName}`}
                  {tableNumber && ` (Meja ${tableNumber})`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'Tunai', label: 'Tunai', icon: Banknote },
                { id: 'QRIS', label: 'QRIS', icon: QrCode },
              ].map(m => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as any)}
                    className={`py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 transition ${
                      active
                        ? 'border-emerald-600 bg-emerald-600 text-white font-bold shadow-xs'
                        : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 font-medium'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Input Potongan Harga Manual */}
            <div className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-500 font-medium">Subtotal Pesanan:</span>
                <span className="font-semibold text-zinc-800">{formatRupiah(cartTotal)}</span>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-800 mb-1">
                  Potongan Harga / Diskon (Rp):
                </label>
                <input
                  type="number"
                  min={0}
                  max={cartTotal}
                  value={discountAmount || ''}
                  onChange={(e) => handleDiscountChange(Number(e.target.value) || 0)}
                  placeholder="0 (Masukkan nominal potongan)"
                  className="w-full px-3 py-1.5 text-xs font-bold rounded-lg bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-zinc-200 text-[11px] font-bold">
                <span className="text-zinc-800">Total Setelah Potongan:</span>
                <span className="text-emerald-700 text-xs font-black">{formatRupiah(finalTotal)}</span>
              </div>
            </div>

            {paymentMethod === 'Tunai' && (
              <div className="space-y-2 bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                <label className="block text-[11px] font-semibold text-zinc-800">
                  Nominal Uang Diterima:
                </label>
                <input
                  type="number"
                  value={cashReceived || ''}
                  onChange={(e) => setCashReceived(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 text-xs font-bold rounded-lg bg-white border border-zinc-200 text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />

                <div className="flex flex-wrap gap-1">
                  {[finalTotal, 20000, 50000, 100000].map((amt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCashReceived(amt)}
                      className="px-2 py-0.5 rounded-md bg-white border border-zinc-200 text-zinc-700 font-semibold text-[10px] hover:bg-emerald-600 hover:text-white transition"
                    >
                      {idx === 0 ? 'Uang Pas' : formatRupiah(amt)}
                    </button>
                  ))}
                </div>

                <div className="flex justify-between pt-1.5 border-t border-zinc-200 text-[11px] font-bold">
                  <span className="text-zinc-500">Kembalian:</span>
                  <span className={change >= 0 ? 'text-emerald-700' : 'text-rose-600'}>
                    {formatRupiah(change)}
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="flex-1 py-2 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 font-semibold text-xs transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={
                  isProcessing || (paymentMethod === 'Tunai' && cashReceived < finalTotal)
                }
                onClick={handleExecuteCheckout}
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition disabled:opacity-50"
              >
                <span>{isProcessing ? 'Memproses...' : 'Selesaikan Transaksi'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DRAFT PESANAN MODAL (DARI NAVBAR DI SAMPING OUTLET) */}
      {isDraftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-zinc-200 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-800 flex items-center justify-center">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 text-base">
                    Draft Pesanan • {activeOutlet?.name}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Pilih draft pesanan atau bagikan QR meja ke pelanggan
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDraftModalOpen(false);
                    setIsQrModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>QR Meja</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDraftModalOpen(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-y-auto flex-1">
              {outletDrafts.length === 0 ? (
                <div className="py-12 text-center text-zinc-400 text-xs">
                  Belum ada draft pesanan tersimpan di {activeOutlet?.name}.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                      <th className="py-2.5 px-3">NAMA PELANGGAN</th>
                      <th className="py-2.5 px-3">NO. MEJA</th>
                      <th className="py-2.5 px-3">PESANAN</th>
                      <th className="py-2.5 px-3 text-right">TOTAL PEMBAYARAN</th>
                      <th className="py-2.5 px-3 text-right">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {outletDrafts.map(draft => (
                      <tr key={draft.id} className="hover:bg-zinc-50">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-zinc-900">{draft.customerName}</span>
                            {draft.id.startsWith('DRF-QR-') && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                                QR
                              </span>
                            )}
                          </div>
                          {draft.createdAt && (
                            <p className="text-[10px] text-zinc-400 mt-0.5">
                              {formatDateTime(draft.createdAt)}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 text-[11px] font-semibold">
                            Meja {draft.tableNumber}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-zinc-600">
                          {draft.items.map(i => `${i.name} (${i.qty}x)`).join(', ')}
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-zinc-900">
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
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition"
                            >
                              Ke Keranjang
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteDraftOrder(draft.id)}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-zinc-200 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-base">
                  Riwayat Struk • {activeOutlet?.name}
                </h3>
                <p className="text-xs text-zinc-500">
                  Daftar transaksi terbaru di cabang ini
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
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
                    <tr className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 border-b border-zinc-200">
                      <th className="py-2.5 px-3">ID TRANSAKSI</th>
                      <th className="py-2.5 px-3">WAKTU</th>
                      <th className="py-2.5 px-3">PELANGGAN / MEJA</th>
                      <th className="py-2.5 px-3">KASIR</th>
                      <th className="py-2.5 px-3 text-right">TOTAL</th>
                      <th className="py-2.5 px-3 text-center">STRUK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {outletTransactions.map(tx => {
                      const custName = tx.customerName || (tx as any).customer_name;
                      const tblNum = tx.tableNumber || (tx as any).table_number;
                      return (
                        <tr key={tx.id} className="hover:bg-zinc-50">
                          <td className="py-2.5 px-3 font-mono font-bold text-zinc-900">
                            {tx.id}
                          </td>
                          <td className="py-2.5 px-3 text-zinc-500">
                            {formatDateTime(tx.timestamp || '')}
                          </td>
                          <td className="py-2.5 px-3">
                            {custName || tblNum ? (
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-zinc-900">
                                  {custName || 'Pelanggan'}
                                </span>
                                {tblNum && (
                                  <span className="px-1.5 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-[10px] font-semibold text-zinc-700">
                                    Meja {tblNum}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-zinc-400">-</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-zinc-600">
                            {tx.cashierName || (tx as any).cashier_name}
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-zinc-900">
                            {formatRupiah(tx.total)}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              type="button"
                              onClick={() => {
                                setIsHistoryOpen(false);
                                setActiveReceiptTx(tx);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-emerald-600 text-zinc-700 hover:text-white border border-zinc-200 font-semibold text-[11px] inline-flex items-center gap-1 transition"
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
      <QrTableModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        initialOutletId={posOutletId}
        lockOutlet={!isSuperadmin}
      />
    </div>
  );
}
