'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Coffee,
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  MapPin,
  User as UserIcon,
  Hash,
  X,
  QrCode,
  ArrowRight,
  Loader2,
  Store,
} from 'lucide-react';
import { useKodpen, formatRupiah, formatDateTime } from '@/lib/KodpenContext';
import { getSupabaseClient, setSupabaseConfig } from '@/lib/supabase';
import { CartItem, DraftOrder, Outlet, Product } from '@/lib/types';

function CustomerOrderContent() {
  const searchParams = useSearchParams();
  const {
    outlets: contextOutlets,
    products: contextProducts,
    submitCustomerDraftOrder,
    showToast,
  } = useKodpen();

  const paramOutlet = searchParams.get('outlet') || '';
  const paramTable = searchParams.get('meja') || searchParams.get('table') || '';
  const paramSbUrl = searchParams.get('sb_url') || '';
  const paramSbKey = searchParams.get('sb_key') || '';

  const [outlets, setOutlets] = useState<Outlet[]>(contextOutlets);
  const [products, setProducts] = useState<Product[]>(contextProducts);
  const [selectedOutletId, setSelectedOutletId] = useState<string>(
    paramOutlet || contextOutlets[0]?.id || 'OUTLET_1'
  );
  const [customerName, setCustomerName] = useState<string>('');
  const [tableNumber, setTableNumber] = useState<string>(paramTable);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isLoadingMenu, setIsLoadingMenu] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedDraft, setSubmittedDraft] = useState<DraftOrder | null>(null);

  // Update fallback data when context local cache hydrates
  useEffect(() => {
    if (outlets.length === 0 && contextOutlets.length > 0) {
      setOutlets(contextOutlets);
    }
    if (products.length === 0 && contextProducts.length > 0) {
      setProducts(contextProducts);
    }
  }, [contextOutlets, contextProducts, outlets.length, products.length]);

  // Sync table number if URL param changes
  useEffect(() => {
    if (paramTable) setTableNumber(paramTable);
  }, [paramTable]);

  // Lightweight public fetch: ONLY active products & outlets (minimal Supabase usage)
  useEffect(() => {
    let active = true;

    const loadPublicCatalog = async () => {
      try {
        if (paramSbUrl && paramSbKey && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
          setSupabaseConfig(paramSbUrl, paramSbKey);
        }

        const client = getSupabaseClient();
        if (!client) {
          if (active) setIsLoadingMenu(false);
          return;
        }

        const [{ data: sbOutlets }, { data: sbProducts }] = await Promise.all([
          client.from('outlets').select('id, code, name, address').order('id', { ascending: true }),
          client
            .from('products')
            .select('id, name, category, add_on_category, outlet_ids, price, image, active')
            .eq('active', true),
        ]);

        if (!active) return;

        if (sbOutlets && sbOutlets.length > 0) {
          const mappedOutlets: Outlet[] = sbOutlets.map((o: any) => ({
            id: o.id,
            code: o.code || o.id,
            name: o.name || 'Outlet',
            address: o.address || '',
          }));
          setOutlets(mappedOutlets);
          if (paramOutlet && mappedOutlets.some(o => o.id === paramOutlet)) {
            setSelectedOutletId(paramOutlet);
          } else if (!mappedOutlets.some(o => o.id === selectedOutletId)) {
            setSelectedOutletId(mappedOutlets[0].id);
          }
        }

        if (sbProducts && sbProducts.length > 0) {
          const mappedProducts: Product[] = sbProducts.map((p: any) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            addOnCategory: p.add_on_category || '',
            outletIds:
              Array.isArray(p.outlet_ids) && p.outlet_ids.length > 0
                ? p.outlet_ids
                : ['ALL'],
            price: Number(p.price) || 0,
            image: p.image || '',
            recipe: [],
            active: p.active ?? true,
          }));
          setProducts(mappedProducts);
        }
      } catch (err) {
        console.error('Public menu fetch failed, using local fallback:', err);
      } finally {
        if (active) setIsLoadingMenu(false);
      }
    };

    loadPublicCatalog();
    return () => {
      active = false;
    };
  }, [paramOutlet, paramSbUrl, paramSbKey]);

  const activeOutlet = useMemo(() => {
    return outlets.find(o => o.id === selectedOutletId) || outlets[0];
  }, [outlets, selectedOutletId]);

  const outletProducts = useMemo(() => {
    const targetOutletId = activeOutlet?.id || selectedOutletId;
    return products.filter(p => {
      const matchesOutlet =
        !p.outletIds ||
        p.outletIds.length === 0 ||
        p.outletIds.includes('ALL') ||
        p.outletIds.includes(targetOutletId);
      return matchesOutlet && p.active;
    });
  }, [products, activeOutlet?.id, selectedOutletId]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(outletProducts.map(p => p.category).filter(Boolean)));
    return ['Semua', ...unique];
  }, [outletProducts]);

  const filteredProducts = useMemo(() => {
    return outletProducts.filter(p => {
      const matchesCat = categoryFilter === 'Semua' || p.category === categoryFilter;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [outletProducts, categoryFilter, searchQuery]);

  const totalItems = useMemo(() => cart.reduce((sum, i) => sum + i.qty, 0), [cart]);
  const totalAmount = useMemo(
    () => cart.reduce((sum, i) => sum + i.price * i.qty, 0),
    [cart]
  );

  const getProductQty = (productId: string) =>
    cart.find(c => c.productId === productId)?.qty || 0;

  const addItem = (prod: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === prod.id);
      if (existing) {
        return prev.map(i =>
          i.productId === prod.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          category: prod.category,
          addOnCategory: prod.addOnCategory,
          price: prod.price,
          qty: 1,
        },
      ];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.productId === productId ? { ...item, qty: item.qty + delta } : item
        )
        .filter(item => item.qty > 0)
    );
  };

  const handleSubmitOrder = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (cart.length === 0) {
      showToast('Pilih minimal 1 menu terlebih dahulu!', 'warning');
      return;
    }

    const cleanName = customerName.trim();
    const cleanTable = tableNumber.trim();

    if (!cleanName) {
      showToast('Mohon isi Nama Pelanggan terlebih dahulu!', 'warning');
      setIsCartOpen(true);
      return;
    }
    if (!cleanTable) {
      showToast('Mohon isi Nomor Meja terlebih dahulu!', 'warning');
      setIsCartOpen(true);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitCustomerDraftOrder({
        outletId: activeOutlet?.id || selectedOutletId,
        customerName: cleanName,
        tableNumber: cleanTable,
        items: cart,
        total: totalAmount,
      });

      if (result.ok) {
        setSubmittedDraft(result.draft);
        setCart([]);
        setIsCartOpen(false);
        showToast('Pesanan berhasil dikirim ke Kasir!', 'success');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirmation Screen after sending order
  if (submittedDraft) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm max-w-md w-full p-6 sm:p-7 space-y-5 animate-in fade-in duration-200">
          <div className="text-center space-y-2.5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-xl font-bold text-zinc-900">Pesanan Terkirim ke Kasir!</h1>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Pesanan Anda sudah otomatis masuk ke <strong>Draft Pesanan</strong> kasir. Silakan menuju kasir untuk konfirmasi dan pembayaran.
            </p>
          </div>

          <div className="bg-zinc-50 rounded-2xl border border-zinc-200 p-4 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500">Kode Draft</span>
              <span className="font-mono font-bold text-zinc-900">{submittedDraft.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Outlet</span>
              <span className="font-semibold text-zinc-900">{activeOutlet?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Nama Pelanggan</span>
              <span className="font-bold text-zinc-900">{submittedDraft.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Nomor Meja</span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                Meja {submittedDraft.tableNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Waktu Pesan</span>
              <span className="text-zinc-700">{formatDateTime(submittedDraft.createdAt)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Rincian Pesanan
            </p>
            <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-2xl px-3.5">
              {submittedDraft.items.map((item, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-zinc-900">{item.name}</p>
                    <p className="text-[11px] text-zinc-500">
                      {item.qty} x {formatRupiah(item.price)}
                    </p>
                  </div>
                  <span className="font-bold text-zinc-900">
                    {formatRupiah(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 px-1">
              <span className="text-xs font-semibold text-zinc-600">Total Tagihan</span>
              <span className="text-lg font-black text-emerald-700">
                {formatRupiah(submittedDraft.total)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSubmittedDraft(null)}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Pesanan Tambahan</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 pb-28">
      {/* Top Bar */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-zinc-900 text-sm sm:text-base tracking-tight truncate">
                  Kodpen Coffee
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0">
                  <QrCode className="w-3 h-3" /> Order Meja
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 truncate flex items-center gap-1">
                <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                <span className="truncate">
                  {activeOutlet?.name}
                  {activeOutlet?.address ? ` • ${activeOutlet.address}` : ''}
                </span>
              </p>
            </div>
          </div>

          {tableNumber && (
            <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold shrink-0">
              Meja {tableNumber}
            </span>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* Customer Info Card */}
        <section className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
              Identitas Pemesan
            </h2>
            {!paramOutlet && outlets.length > 1 && (
              <div className="flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-zinc-400" />
                <select
                  value={activeOutlet?.id || selectedOutletId}
                  onChange={e => setSelectedOutletId(e.target.value)}
                  className="text-[11px] font-semibold bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1 text-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                >
                  {outlets.map(o => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                Nama Pelanggan <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  placeholder="Contoh: Budi / Rina"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                Nomor Meja <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Hash className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tableNumber}
                  onChange={e => setTableNumber(e.target.value)}
                  placeholder="Contoh: 1 / A2"
                  className="w-full pl-9 pr-3 py-2 text-xs font-bold rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-medium">
            Promo Loyalty: Beli 9x dengan nama terdaftar, pesanan ke-10 otomatis gratis 1 Kopi Americano di kasir!
          </p>
        </section>

        {/* Search & Category Filters */}
        <section className="bg-white rounded-2xl border border-zinc-200 shadow-xs p-3.5 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Cari kopi, non-kopi, makanan atau snack..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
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
                    : 'bg-zinc-100 text-zinc-600 border border-zinc-200 hover:bg-zinc-200/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Menu Grid */}
        {isLoadingMenu ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center">
            <Loader2 className="w-7 h-7 text-emerald-600 animate-spin mx-auto mb-2" />
            <p className="text-xs text-zinc-500">Memuat daftar menu...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200 p-10 text-center space-y-2">
            <Coffee className="w-8 h-8 text-zinc-400 mx-auto" />
            <p className="text-sm font-bold text-zinc-800">Menu belum tersedia</p>
            <p className="text-xs text-zinc-500">
              Tidak ada menu aktif yang cocok dengan filter atau outlet ini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {filteredProducts.map(prod => {
              const qty = getProductQty(prod.id);
              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-xs flex flex-col justify-between hover:border-emerald-400 transition"
                >
                  <div className="relative h-32 sm:h-36 bg-zinc-100 overflow-hidden">
                    <img
                      src={
                        prod.image ||
                        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80'
                      }
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/95 border border-zinc-200 text-zinc-800 text-[10px] font-bold">
                      {prod.category}
                    </span>
                  </div>

                  <div className="p-3 flex flex-col justify-between flex-1 gap-2.5">
                    <div>
                      <h3 className="font-bold text-zinc-900 text-xs sm:text-sm line-clamp-2">
                        {prod.name}
                      </h3>
                      <p className="text-emerald-700 font-black text-xs sm:text-sm mt-1">
                        {formatRupiah(prod.price)}
                      </p>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => addItem(prod)}
                        className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Tambah</span>
                      </button>
                    ) : (
                      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => updateQty(prod.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-emerald-200 text-emerald-700 flex items-center justify-center hover:bg-emerald-100 transition"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-xs text-emerald-800 px-2">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(prod.id, 1)}
                          className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center hover:bg-emerald-700 transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Bottom Sticky Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 p-3 sm:p-4 bg-gradient-to-t from-zinc-50 via-zinc-50/95 to-transparent">
          <div className="max-w-3xl mx-auto">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg flex items-center justify-between gap-3 transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold">{totalItems} Item Dipilih</p>
                  <p className="text-[11px] text-emerald-100">
                    {customerName.trim() ? customerName.trim() : 'Isi nama'} •{' '}
                    {tableNumber.trim() ? `Meja ${tableNumber.trim()}` : 'Isi no. meja'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-black text-sm">{formatRupiah(totalAmount)}</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Order Review Drawer / Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
          <form
            onSubmit={handleSubmitOrder}
            className="bg-white rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 shadow-xl border border-zinc-200 max-h-[88vh] flex flex-col gap-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div>
                <h3 className="font-bold text-zinc-900 text-base">Konfirmasi Pesanan</h3>
                <p className="text-[11px] text-zinc-500">
                  Pesanan otomatis masuk ke Draft Kasir {activeOutlet?.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Name & Table Number verification */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                  Nama Pelanggan *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                  No. Meja *
                </label>
                <input
                  type="text"
                  required
                  value={tableNumber}
                  onChange={e => setTableNumber(e.target.value)}
                  placeholder="No."
                  className="w-full px-3 py-2 text-xs font-bold rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="overflow-y-auto flex-1 space-y-2 pr-1">
              {cart.map(item => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-xs text-zinc-900 truncate">{item.name}</p>
                    <p className="text-[11px] text-zinc-500">
                      {formatRupiah(item.price)} x {item.qty}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, -1)}
                      className="w-6 h-6 rounded-lg bg-white border border-zinc-200 text-zinc-700 flex items-center justify-center hover:bg-zinc-100"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold text-zinc-900">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, 1)}
                      className="w-6 h-6 rounded-lg bg-white border border-zinc-200 text-zinc-700 flex items-center justify-center hover:bg-zinc-100"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQty(item.productId, -item.qty)}
                      className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-100 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-zinc-600">Total Pesanan</span>
                <span className="font-black text-emerald-700 text-base">
                  {formatRupiah(totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || cart.length === 0}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim Pesanan...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Kirim Pesanan ke Kasir</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function CustomerOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-zinc-50">
          <Loader2 className="w-7 h-7 text-emerald-600 animate-spin" />
        </div>
      }
    >
      <CustomerOrderContent />
    </Suspense>
  );
}
