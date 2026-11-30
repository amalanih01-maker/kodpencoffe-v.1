"use client";

import React, { useState, useEffect, useMemo } from 'react';
import {
  Store,
  User,
  Lock,
  LogIn,
  RotateCcw,
  LayoutDashboard,
  ShoppingBag,
  Receipt,
  LogOut,
  Search,
  MapPin,
  ShoppingCart,
  CreditCard,
  Banknote,
  QrCode,
  Printer,
  X,
  Plus,
  Pencil,
  Trash2,
  SlidersHorizontal,
  Upload,
  Settings,
  RefreshCw,
  Wallet,
  Coffee,
  Award,
  FlaskConical,
  Check,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  Package
} from 'lucide-react';
import {
  SeedOutlets,
  SeedUsers,
  SeedProducts,
  SeedIngredients,
  SeedStocks,
  SeedIngredientStocks,
  SeedIngredientLogs
} from '@/data/seed';
import {
  Outlet,
  User as UserType,
  Role,
  Product,
  Ingredient,
  CartItem,
  Transaction,
  IngredientLog,
  RecipeItem
} from '@/lib/types';
import { getSupabaseClient, setSupabaseConfig, clearSupabaseConfig } from '@/lib/supabase';

export default function POSPage() {
  // State: Data Core
  const [outlets] = useState<Outlet[]>(SeedOutlets);
  const [users, setUsers] = useState<UserType[]>(SeedUsers);
  const [products, setProducts] = useState<Product[]>(SeedProducts);
  const [ingredients, setIngredients] = useState<Ingredient[]>(SeedIngredients);
  const [stocks, setStocks] = useState<Record<string, Record<string, number>>>(SeedStocks);
  const [ingredientStocks, setIngredientStocks] = useState<Record<string, Record<string, number>>>(SeedIngredientStocks);
  const [ingredientLogs, setIngredientLogs] = useState<IngredientLog[]>(SeedIngredientLogs);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // State: Auth & Session
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [activeOutletId, setActiveOutletId] = useState<string>('OUTLET_1');
  const [currentRoute, setCurrentRoute] = useState<'pos' | 'admin'>('pos');
  const [adminTab, setAdminTab] = useState<'transactions' | 'stocks' | 'ingredients' | 'products' | 'users'>('transactions');
  const switchAdminTab = (tab: 'transactions' | 'stocks' | 'ingredients' | 'products' | 'users') => {
    setAdminTab(tab);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('KODPEN_ADMIN_TAB', tab);
    }
  };

  // State: POS Cart & Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS' | 'Debit'>('Tunai');
  const [cashReceived, setCashReceived] = useState<number>(0);

  // State: Modals
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);

  // State: Modals Form Data
  const [stockModalData, setStockModalData] = useState<{ productId: string; outletId: string; mode: 'ADD' | 'EDIT'; amount: number; note: string } | null>(null);
  const [ingStockModalData, setIngStockModalData] = useState<{ ingId: string; outletId: string; mode: 'ADD' | 'EDIT'; amount: number; note: string } | null>(null);
  const [ingEditData, setIngEditData] = useState<{ id?: string; name: string; category: string; unit: string; min_stock: number; initO1?: number; initO2?: number; initO3?: number } | null>(null);
  const [productEditData, setProductEditData] = useState<{ id?: string; name: string; category: string; price: number; image: string; active: boolean; recipe: RecipeItem[]; initO1?: number; initO2?: number; initO3?: number } | null>(null);
  const [userEditData, setUserEditData] = useState<{ id?: string; name: string; username: string; password?: string; role: Role; outlet_id: string | null; active: boolean } | null>(null);

  // State: Admin Filters
  const [filterTxOutlet, setFilterTxOutlet] = useState<string>('ALL');
  const [filterTxDate, setFilterTxDate] = useState<string>('');
  const [filterTxMethod, setFilterTxMethod] = useState<string>('ALL');
  const [filterStockSearch, setFilterStockSearch] = useState<string>('');
  const [filterIngSearch, setFilterIngSearch] = useState<string>('');
  const [filterIngCat, setFilterIngCat] = useState<string>('ALL');

  // State: UI & Status
  const [clock, setClock] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null);
  const [isCloudDb, setIsCloudDb] = useState<boolean>(false);
  const [sbConfigInput, setSbConfigInput] = useState<{ url: string; key: string }>({ url: '', key: '' });
  const [loginForm, setLoginForm] = useState({ username: '', password: '', error: '' });

  // Toast Helper
  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setToastMsg({ message, type });
    setTimeout(() => setToastMsg(null), 3200);
  };

  // Rupiah Formatter
  const formatRupiah = (val: number) => 'Rp ' + Number(val || 0).toLocaleString('id-ID');

  // Format Date
  const formatDateTime = (iso?: string) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  // Clock Ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setClock(new Date().toLocaleDateString('id-ID', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Initialize Data from LocalStorage / Supabase
  useEffect(() => {
    const savedCache = localStorage.getItem('KODPEN_POS_DATA_CACHE') || localStorage.getItem('NUSANTARA_POS_DATA_CACHE');
    if (savedCache) {
      try {
        const parsed = JSON.parse(savedCache);
        if (parsed.users && parsed.users.length) setUsers(parsed.users);
        if (parsed.products && parsed.products.length) setProducts(parsed.products);
        if (parsed.ingredients && parsed.ingredients.length) setIngredients(parsed.ingredients);
        if (parsed.stocks) setStocks(parsed.stocks);
        if (parsed.ingredientStocks) setIngredientStocks(parsed.ingredientStocks);
        if (parsed.ingredientLogs) setIngredientLogs(parsed.ingredientLogs);
        if (parsed.transactions && parsed.transactions.length) setTransactions(parsed.transactions);
      } catch (e) {
        console.error(e);
      }
    }

    const savedSession = sessionStorage.getItem('KODPEN_POS_AUTH_SESSION') || sessionStorage.getItem('NUSANTARA_POS_AUTH_SESSION');
    if (savedSession) {
      try {
        const u = JSON.parse(savedSession);
        setCurrentUser(u);
        if (u.role === 'KASIR' && u.outlet_id) setActiveOutletId(u.outlet_id);
        setCurrentRoute(u.role === 'SUPERADMIN' ? 'admin' : 'pos');
      } catch (e) {}
    }

    const savedTab = sessionStorage.getItem('KODPEN_ADMIN_TAB') as any;
    if (savedTab) setAdminTab(savedTab);

    const client = getSupabaseClient();
    if (client) {
      setIsCloudDb(true);
      syncFromSupabase(false);
    }
  }, []);

  // Sync Data to LocalStorage (with optional immediate overrides)
  const saveStateLocally = (overrides?: any) => {
    const saved = localStorage.getItem('KODPEN_POS_DATA_CACHE') || localStorage.getItem('NUSANTARA_POS_DATA_CACHE');
    let currentSaved: any = {};
    if (saved) {
      try { currentSaved = JSON.parse(saved); } catch (e) {}
    }

    const stateObj = {
      users,
      products,
      ingredients,
      stocks,
      ingredientStocks,
      ingredientLogs,
      transactions,
      ...currentSaved,
      ...overrides
    };
    localStorage.setItem('KODPEN_POS_DATA_CACHE', JSON.stringify(stateObj));
    localStorage.setItem('NUSANTARA_POS_DATA_CACHE', JSON.stringify(stateObj));
  };

  // Sync from Supabase Cloud
  const syncFromSupabase = async (notify = true) => {
    const client = getSupabaseClient();
    if (!client) return;

    try {
      const [
        { data: sbUsers },
        { data: sbProducts },
        { data: sbIngredients },
        { data: sbPStocks },
        { data: sbIStocks },
        { data: sbTxs }
      ] = await Promise.all([
        client.from('app_users').select('*'),
        client.from('products').select('*'),
        client.from('ingredients').select('*'),
        client.from('product_stocks').select('*'),
        client.from('ingredient_stocks').select('*'),
        client.from('transactions').select('*').order('created_at', { ascending: false }).limit(50)
      ]);

      if (sbUsers && sbUsers.length) setUsers(sbUsers);
      if (sbProducts && sbProducts.length) setProducts(sbProducts);
      if (sbIngredients && sbIngredients.length) setIngredients(sbIngredients);

      if (sbPStocks && sbPStocks.length) {
        const pMap: Record<string, Record<string, number>> = {};
        sbPStocks.forEach((r: any) => {
          if (!pMap[r.outlet_id]) pMap[r.outlet_id] = {};
          pMap[r.outlet_id][r.product_id] = Number(r.stock);
        });
        setStocks(pMap);
      }

      if (sbIStocks && sbIStocks.length) {
        const iMap: Record<string, Record<string, number>> = {};
        sbIStocks.forEach((r: any) => {
          if (!iMap[r.outlet_id]) iMap[r.outlet_id] = {};
          iMap[r.outlet_id][r.ingredient_id] = Number(r.stock);
        });
        setIngredientStocks(iMap);
      }

      // Sync transactions
      if (sbTxs && sbTxs.length > 0) {
        const mappedTxs: Transaction[] = sbTxs.map((t: any) => ({
          id: t.id,
          outletId: t.outlet_id || 'OUTLET_1',
          outlet_id: t.outlet_id || 'OUTLET_1',
          cashierId: t.cashier_id || 'USR_1',
          cashier_id: t.cashier_id || 'USR_1',
          cashierName: t.cashier_name || 'Kasir',
          cashier_name: t.cashier_name || 'Kasir',
          subtotal: Number(t.subtotal) || 0,
          tax: Number(t.tax) || 0,
          total: Number(t.total) || 0,
          method: t.method || 'Tunai',
          paid: Number(t.paid) || Number(t.total) || 0,
          change: Number(t.change) || 0,
          items: t.items || [],
          timestamp: t.created_at || new Date().toISOString(),
          created_at: t.created_at || new Date().toISOString()
        }));

        setTransactions(prev => {
          const idSet = new Set(mappedTxs.map(x => x.id));
          const localOnly = prev.filter(x => !idSet.has(x.id));
          const merged = [...mappedTxs, ...localOnly];
          saveStateLocally({ transactions: merged });
          return merged;
        });
      } else {
        // If Supabase has 0 transactions but local has some, auto-upload to Supabase!
        const savedCache = localStorage.getItem('KODPEN_POS_DATA_CACHE') || localStorage.getItem('NUSANTARA_POS_DATA_CACHE');
        if (savedCache) {
          try {
            const parsed = JSON.parse(savedCache);
            if (parsed.transactions && parsed.transactions.length > 0) {
              for (const tx of parsed.transactions) {
                await client.from('transactions').upsert({
                  id: tx.id,
                  outlet_id: tx.outletId || tx.outlet_id || 'OUTLET_1',
                  cashier_id: tx.cashierId || tx.cashier_id || 'USR_1',
                  cashier_name: tx.cashierName || tx.cashier_name || 'Kasir',
                  subtotal: Number(tx.subtotal) || 0,
                  tax: Number(tx.tax) || 0,
                  total: Number(tx.total) || 0,
                  method: tx.method || 'Tunai',
                  paid: Number(tx.paid) || Number(tx.total) || 0,
                  change: Number(tx.change) || 0,
                  items: tx.items || [],
                  created_at: tx.timestamp || tx.created_at || new Date().toISOString()
                }, { onConflict: 'id' });
              }
            }
          } catch (e) {}
        }
      }

      if (notify) showToast('Data berhasil disinkronkan dari Supabase!', 'success');
    } catch (err: any) {
      if (notify) showToast('Sinkronisasi Supabase gagal: ' + err.message, 'warning');
    }
  };

  // Auth Handlers
  const handleLogin = (uName: string, pass: string) => {
    const found = users.find(u => u.username.toLowerCase() === uName.toLowerCase() && u.password === pass);
    if (!found) {
      setLoginForm(prev => ({ ...prev, error: 'Username atau password salah!' }));
      return;
    }
    if (!found.active) {
      setLoginForm(prev => ({ ...prev, error: 'Akun Anda dinonaktifkan oleh administrator.' }));
      return;
    }

    setCurrentUser(found);
    sessionStorage.setItem('NUSANTARA_POS_AUTH_SESSION', JSON.stringify(found));
    setLoginForm({ username: '', password: '', error: '' });
    if (found.role === 'KASIR' && found.outlet_id) setActiveOutletId(found.outlet_id);
    setCurrentRoute(found.role === 'SUPERADMIN' ? 'admin' : 'pos');
    showToast(`Selamat datang, ${found.name}!`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCart([]);
    sessionStorage.removeItem('NUSANTARA_POS_AUTH_SESSION');
    showToast('Anda telah keluar dari sistem.', 'info');
  };

  // Totals in Cart
  const { subtotal, tax, total } = useMemo(() => {
    const sub = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const tx = Math.round(sub * 0.1);
    return { subtotal: sub, tax: tx, total: sub + tx };
  }, [cart]);

  // Add / Qty in Cart
  const addToCart = (prodId: string) => {
    const product = products.find(p => p.id === prodId);
    if (!product) return;
    const available = stocks[activeOutletId]?.[prodId] || 0;
    if (available <= 0) return showToast(`Stok ${product.name} habis!`, 'error');

    const existing = cart.find(c => c.productId === prodId);
    if (existing) {
      if (existing.qty + 1 > available) return showToast('Melebihi sisa stok outlet!', 'warning');
      setCart(cart.map(c => c.productId === prodId ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { productId: prodId, name: product.name, price: product.price, qty: 1 }]);
    }
  };

  const updateCartQty = (prodId: string, delta: number) => {
    const existing = cart.find(c => c.productId === prodId);
    if (!existing) return;
    const available = stocks[activeOutletId]?.[prodId] || 0;
    const newQty = existing.qty + delta;

    if (newQty <= 0) {
      setCart(cart.filter(c => c.productId !== prodId));
    } else if (newQty > available) {
      showToast('Melebihi stok yang tersedia!', 'warning');
    } else {
      setCart(cart.map(c => c.productId === prodId ? { ...c, qty: newQty } : c));
    }
  };

  // Checkout Payment Process
  const handleProcessCheckout = async () => {
    if (!currentUser) return;
    if (paymentMethod === 'Tunai' && cashReceived < total) {
      return showToast('Uang tunai kurang dari total tagihan!', 'error');
    }

    const change = paymentMethod === 'Tunai' ? cashReceived - total : 0;
    const client = getSupabaseClient();

    // Calculate BOM ingredients needed
    const reqIngMap: Record<string, number> = {};
    cart.forEach(item => {
      const p = products.find(prod => prod.id === item.productId);
      if (p && Array.isArray(p.recipe)) {
        p.recipe.forEach(r => {
          reqIngMap[r.ingredientId] = (reqIngMap[r.ingredientId] || 0) + (r.qty * item.qty);
        });
      }
    });

    const requiredIngredients = Object.entries(reqIngMap).map(([ingredientId, qty]) => {
      const ing = ingredients.find(i => i.id === ingredientId);
      return { ingredientId, name: ing ? ing.name : ingredientId, unit: ing ? ing.unit : '', qty };
    });

    const payload = {
      outletId: activeOutletId,
      cashierId: currentUser.id,
      cashierName: currentUser.name,
      subtotal,
      tax,
      total,
      method: paymentMethod,
      paid: paymentMethod === 'Tunai' ? cashReceived : total,
      change,
      items: cart,
      requiredIngredients
    };

    if (client) {
      try {
        const { data, error } = await client.rpc('process_pos_transaction', { payload });
        if (error) throw error;
        finalizeCheckout(data.transactionId, payload);
        showToast('Transaksi berhasil dicatat ke Supabase Cloud!', 'success');
        return;
      } catch (err: any) {
        console.warn('RPC process_pos_transaction error, attempting direct table insert:', err);
        try {
          const directTxId = `TRX-${Date.now()}`;
          const { error: txErr } = await client.from('transactions').insert({
            id: directTxId,
            outlet_id: activeOutletId,
            cashier_id: currentUser.id,
            cashier_name: currentUser.name,
            subtotal,
            tax,
            total,
            method: paymentMethod,
            paid: paymentMethod === 'Tunai' ? cashReceived : total,
            change,
            items: cart,
            created_at: new Date().toISOString()
          });

          if (!txErr) {
            for (const it of cart) {
              await client.from('transaction_items').insert({
                transaction_id: directTxId,
                product_id: it.productId,
                product_name: it.name,
                price: it.price,
                qty: it.qty,
                subtotal: it.price * it.qty
              });
            }
            finalizeCheckout(directTxId, payload);
            showToast('Transaksi berhasil disimpan ke Supabase!', 'success');
            return;
          }
        } catch (directErr: any) {
          console.error('Direct insert error:', directErr);
        }
        showToast('Gagal memproses ke Supabase: ' + err.message, 'warning');
      }
    }

    // Fallback: Local
    const localTxId = `TRX-${Date.now()}`;
    finalizeCheckout(localTxId, payload);
    showToast('Transaksi berhasil dicatat (Mode Lokal)!', 'info');
  };

  // Sync any offline / local transactions to Supabase
  const syncLocalTransactionsToSupabase = async () => {
    const client = getSupabaseClient();
    if (!client) {
      showToast('Koneksi Supabase belum terpasang. Silakan masukkan Project URL & Anon Key!', 'warning');
      setActiveModal('modal-supabase');
      return;
    }

    try {
      let syncedCount = 0;
      for (const tx of transactions) {
        const { error } = await client.from('transactions').upsert({
          id: tx.id,
          outlet_id: tx.outletId || tx.outlet_id || 'OUTLET_1',
          cashier_id: tx.cashierId || tx.cashier_id || 'USR_1',
          cashier_name: tx.cashierName || tx.cashier_name || 'Kasir',
          subtotal: Number(tx.subtotal) || 0,
          tax: Number(tx.tax) || 0,
          total: Number(tx.total) || 0,
          method: tx.method || 'Tunai',
          paid: Number(tx.paid) || Number(tx.total) || 0,
          change: Number(tx.change) || 0,
          items: tx.items || [],
          created_at: tx.timestamp || tx.created_at || new Date().toISOString()
        }, { onConflict: 'id' });

        if (!error) {
          syncedCount++;
          if (tx.items && Array.isArray(tx.items)) {
            for (const it of tx.items) {
              try {
                await client.from('transaction_items').insert({
                  transaction_id: tx.id,
                  product_id: it.productId || (it as any).product_id || '',
                  product_name: it.name || (it as any).product_name || '',
                  price: Number(it.price) || 0,
                  qty: Number(it.qty) || 1,
                  subtotal: (Number(it.price) || 0) * (Number(it.qty) || 1)
                });
              } catch (itemErr) {
                // Ignore duplicate item insert
              }
            }
          }
        }
      }

      showToast(`Berhasil menyinkronkan ${syncedCount} transaksi ke Supabase Cloud!`, 'success');
      syncFromSupabase(false);
    } catch (err: any) {
      showToast('Gagal sinkronisasi transaksi: ' + err.message, 'error');
    }
  };

  const finalizeCheckout = (txId: string, payload: any) => {
    // 1. Deduct Product Stocks
    const newStocks = { ...stocks };
    if (!newStocks[activeOutletId]) newStocks[activeOutletId] = {};
    cart.forEach(item => {
      newStocks[activeOutletId][item.productId] = Math.max(0, (newStocks[activeOutletId][item.productId] || 0) - item.qty);
    });
    setStocks(newStocks);

    // 2. Deduct Ingredient Stocks
    const newIStocks = { ...ingredientStocks };
    if (!newIStocks[activeOutletId]) newIStocks[activeOutletId] = {};
    payload.requiredIngredients.forEach((ing: any) => {
      newIStocks[activeOutletId][ing.ingredientId] = Math.max(0, (newIStocks[activeOutletId][ing.ingredientId] || 0) - ing.qty);
    });
    setIngredientStocks(newIStocks);

    const newTx: Transaction = {
      id: txId,
      ...payload,
      timestamp: new Date().toISOString()
    };
    const updatedTxs = [newTx, ...transactions];
    setTransactions(updatedTxs);

    setCart([]);
    setActiveModal(null);
    setActiveReceiptTx(newTx);
    saveStateLocally({
      stocks: newStocks,
      ingredientStocks: newIStocks,
      transactions: updatedTxs
    });
  };

  // Save Stock per Outlet
  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalData) return;
    const { productId, outletId, mode, amount } = stockModalData;
    const oldStock = stocks[outletId]?.[productId] || 0;
    const newStock = mode === 'ADD' ? oldStock + amount : amount;

    const updatedStocks = {
      ...stocks,
      [outletId]: {
        ...(stocks[outletId] || {}),
        [productId]: newStock
      }
    };
    setStocks(updatedStocks);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('product_stocks').upsert({
          outlet_id: outletId,
          product_id: productId,
          stock: newStock
        }, { onConflict: 'outlet_id,product_id' });
      } catch (err) {}
    }

    setActiveModal(null);
    saveStateLocally();
    showToast('Stok produk berhasil diperbarui!', 'success');
  };

  // Save Ingredient Stock per Outlet
  const handleSaveIngredientStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingStockModalData) return;
    const { ingId, outletId, mode, amount, note } = ingStockModalData;
    const ing = ingredients.find(i => i.id === ingId);
    if (!ing) return;

    const oldStock = ingredientStocks[outletId]?.[ingId] || 0;
    const newStock = mode === 'ADD' ? oldStock + amount : amount;

    const updatedIStocks = {
      ...ingredientStocks,
      [outletId]: {
        ...(ingredientStocks[outletId] || {}),
        [ingId]: newStock
      }
    };
    setIngredientStocks(updatedIStocks);

    const newLog: IngredientLog = {
      id: `ILOG-${Date.now()}`,
      timestamp: new Date().toISOString(),
      outletId,
      ingredientName: ing.name,
      type: mode === 'ADD' ? 'Restock (+)' : 'Edit Stok',
      delta: mode === 'ADD' ? `+${amount.toLocaleString('id-ID')} ${ing.unit}` : `${oldStock} → ${newStock} ${ing.unit}`,
      note: note || '-'
    };
    setIngredientLogs([newLog, ...ingredientLogs]);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_stocks').upsert({
          outlet_id: outletId,
          ingredient_id: ingId,
          stock: newStock
        }, { onConflict: 'outlet_id,ingredient_id' });
      } catch (err) {}
    }

    setActiveModal(null);
    saveStateLocally();
    showToast(`Stok ${ing.name} berhasil diperbarui!`, 'success');
  };

  // Save Ingredient Definition
  const handleSaveIngredientDef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingEditData) return;

    const client = getSupabaseClient();

    if (ingEditData.id) {
      setIngredients(ingredients.map(i => i.id === ingEditData.id ? { ...i, ...ingEditData } as Ingredient : i));
      if (client) {
        try {
          await client.from('ingredients').update({
            name: ingEditData.name,
            category: ingEditData.category,
            unit: ingEditData.unit,
            min_stock: ingEditData.min_stock
          }).eq('id', ingEditData.id);
        } catch (err) {}
      }
      showToast(`Bahan baku "${ingEditData.name}" diperbarui!`, 'success');
    } else {
      const newId = `ING_${Date.now()}`;
      const newIng: Ingredient = {
        id: newId,
        name: ingEditData.name,
        category: ingEditData.category,
        unit: ingEditData.unit,
        min_stock: ingEditData.min_stock
      };
      setIngredients([...ingredients, newIng]);

      const updatedIStocks = {
        ...ingredientStocks,
        OUTLET_1: { ...(ingredientStocks.OUTLET_1 || {}), [newId]: ingEditData.initO1 || 0 },
        OUTLET_2: { ...(ingredientStocks.OUTLET_2 || {}), [newId]: ingEditData.initO2 || 0 },
        OUTLET_3: { ...(ingredientStocks.OUTLET_3 || {}), [newId]: ingEditData.initO3 || 0 }
      };
      setIngredientStocks(updatedIStocks);

      if (client) {
        try {
          await client.from('ingredients').insert(newIng);
          await client.from('ingredient_stocks').insert([
            { outlet_id: 'OUTLET_1', ingredient_id: newId, stock: ingEditData.initO1 || 0 },
            { outlet_id: 'OUTLET_2', ingredient_id: newId, stock: ingEditData.initO2 || 0 },
            { outlet_id: 'OUTLET_3', ingredient_id: newId, stock: ingEditData.initO3 || 0 }
          ]);
        } catch (err) {}
      }

      showToast(`Bahan baku "${newIng.name}" berhasil dibuat!`, 'success');
    }

    setActiveModal(null);
    saveStateLocally();
  };

  // Save Product Definition & Recipe
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productEditData) return;

    const client = getSupabaseClient();

    if (productEditData.id) {
      setProducts(products.map(p => p.id === productEditData.id ? { ...p, ...productEditData } as Product : p));
      if (client) {
        try {
          await client.from('products').update({
            name: productEditData.name,
            category: productEditData.category,
            price: productEditData.price,
            image: productEditData.image,
            active: productEditData.active,
            recipe: productEditData.recipe
          }).eq('id', productEditData.id);
        } catch (err) {}
      }
      showToast(`Produk "${productEditData.name}" berhasil diperbarui!`, 'success');
    } else {
      const newId = `PRD_${Date.now()}`;
      const newProd: Product = {
        id: newId,
        name: productEditData.name,
        category: productEditData.category,
        price: productEditData.price,
        image: productEditData.image || 'https://placehold.co/400x300',
        active: productEditData.active,
        recipe: productEditData.recipe
      };
      setProducts([...products, newProd]);

      const updatedStocks = {
        ...stocks,
        OUTLET_1: { ...(stocks.OUTLET_1 || {}), [newId]: productEditData.initO1 || 0 },
        OUTLET_2: { ...(stocks.OUTLET_2 || {}), [newId]: productEditData.initO2 || 0 },
        OUTLET_3: { ...(stocks.OUTLET_3 || {}), [newId]: productEditData.initO3 || 0 }
      };
      setStocks(updatedStocks);

      if (client) {
        try {
          await client.from('products').insert(newProd);
          await client.from('product_stocks').insert([
            { outlet_id: 'OUTLET_1', product_id: newId, stock: productEditData.initO1 || 0 },
            { outlet_id: 'OUTLET_2', product_id: newId, stock: productEditData.initO2 || 0 },
            { outlet_id: 'OUTLET_3', product_id: newId, stock: productEditData.initO3 || 0 }
          ]);
        } catch (err) {}
      }

      showToast(`Produk baru "${newProd.name}" berhasil ditambahkan!`, 'success');
    }

    setActiveModal(null);
    saveStateLocally();
  };

  // Save User (Add or Edit)
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEditData) return;

    if (userEditData.id) {
      const updatedUsers = users.map(u => {
        if (u.id === userEditData.id) {
          return {
            ...u,
            name: userEditData.name,
            username: userEditData.username,
            role: userEditData.role,
            outlet_id: userEditData.role === 'SUPERADMIN' ? null : userEditData.outlet_id,
            active: userEditData.active,
            ...(userEditData.password ? { password: userEditData.password } : {})
          };
        }
        return u;
      });
      setUsers(updatedUsers);

      const client = getSupabaseClient();
      if (client) {
        try {
          const updatePayload: any = {
            name: userEditData.name,
            username: userEditData.username,
            role: userEditData.role,
            outlet_id: userEditData.role === 'SUPERADMIN' ? null : userEditData.outlet_id,
            active: userEditData.active
          };
          if (userEditData.password) {
            updatePayload.password = userEditData.password;
          }
          await client.from('app_users').update(updatePayload).eq('id', userEditData.id);
        } catch (err) {}
      }

      showToast(`Data user "${userEditData.name}" berhasil diperbarui!`, 'success');
    } else {
      const newId = `USR_${Date.now()}`;
      const newUser: UserType = {
        id: newId,
        name: userEditData.name,
        username: userEditData.username,
        password: userEditData.password || '123456',
        role: userEditData.role,
        outlet_id: userEditData.role === 'SUPERADMIN' ? null : userEditData.outlet_id,
        active: userEditData.active
      };
      setUsers([...users, newUser]);

      const client = getSupabaseClient();
      if (client) {
        try {
          await client.from('app_users').insert(newUser);
        } catch (err) {}
      }

      showToast(`User baru "${newUser.name}" berhasil ditambahkan!`, 'success');
    }

    setActiveModal(null);
    saveStateLocally();
  };

  // Toggle user active status
  const handleToggleUserStatus = async (userToToggle: UserType) => {
    if (currentUser?.id === userToToggle.id) {
      showToast('Anda tidak dapat menonaktifkan akun sendiri yang sedang aktif!', 'warning');
      return;
    }

    const updatedActive = !userToToggle.active;
    const updatedUsers = users.map(u => u.id === userToToggle.id ? { ...u, active: updatedActive } : u);
    setUsers(updatedUsers);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('app_users').update({ active: updatedActive }).eq('id', userToToggle.id);
      } catch (err) {}
    }

    saveStateLocally();
    showToast(`Akun ${userToToggle.name} ${updatedActive ? 'diaktifkan' : 'dinonaktifkan'}.`, 'info');
  };

  // Render Login View
  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 font-sans">
        {toastMsg && (
          <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs shadow-xl border border-slate-700">
            {toastMsg.message}
          </div>
        )}

        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
          <div className="bg-indigo-600 px-6 py-7 text-white text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 backdrop-blur-sm mb-3">
              <Store className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Kodpen Coffee</h1>
            <p className="text-indigo-100 text-xs mt-1 font-medium">Sistem Kasir Multi-Outlet & RBAC (Next.js & Supabase)</p>
          </div>

          <div className="p-6 sm:p-8">
            <form onSubmit={(e) => { e.preventDefault(); handleLogin(loginForm.username, loginForm.password); }} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Username</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                    placeholder="Masukkan username..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {loginForm.error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{loginForm.error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Masuk ke Sistem
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-3">Quick Login (Demo Seed)</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleLogin('superadmin', 'admin123')}
                  className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-left transition"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-indigo-900">Superadmin</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-600 text-white font-semibold">ALL</span>
                  </div>
                  <p className="text-[11px] text-indigo-600 mt-0.5">superadmin / admin123</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleLogin('kasir1', 'kasir123')}
                  className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-left transition"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-emerald-900">Kasir 1</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white font-semibold">O-1</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 mt-0.5">kasir1 / kasir123</p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Outlet Object
  const currentOutlet = outlets.find(o => o.id === activeOutletId) || outlets[0];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50">
      {/* Toast */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white text-xs shadow-xl border border-slate-700 flex items-center gap-2">
          <span>{toastMsg.message}</span>
        </div>
      )}

      {/* Top Supabase Status Bar */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isCloudDb ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
          <span className="font-medium">
            {isCloudDb ? 'Terhubung ke Supabase (Cloud)' : 'Mode Database: Local Storage (Demo)'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveModal('modal-supabase')}
          className="text-[11px] bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1.5"
        >
          <Settings className="w-3.5 h-3.5" />
          Konfigurasi Supabase
        </button>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base tracking-tight">Kodpen Coffee</span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {currentRoute === 'admin' ? 'Semua Outlet (3 Cabang)' : currentOutlet.name}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">{clock || 'Memuat waktu...'}</p>
            </div>

            {currentUser.role === 'SUPERADMIN' && (
              <div className="hidden ml-4 pl-4 border-l border-slate-200 md:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentRoute('admin')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                    currentRoute === 'admin' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Dashboard Superadmin
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentRoute('pos')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 ${
                    currentRoute === 'pos' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Mode Kasir (POS)
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {currentUser.role === 'SUPERADMIN' && currentRoute === 'pos' && (
              <select
                value={activeOutletId}
                onChange={(e) => setActiveOutletId(e.target.value)}
                className="text-xs font-semibold bg-amber-50 border border-amber-300 text-amber-900 rounded-lg px-2.5 py-1.5 focus:outline-none"
              >
                {outlets.map(o => (
                  <option key={o.id} value={o.id}>Simulasi: {o.name}</option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => syncFromSupabase(true)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5"
              title="Sinkronisasi dari Supabase"
            >
              <RefreshCw className="w-4 h-4 text-indigo-600" />
              <span className="hidden lg:inline">Sinkronisasi</span>
            </button>

            {currentRoute === 'pos' && (
              <button
                type="button"
                onClick={() => setActiveModal('modal-history')}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5"
              >
                <Receipt className="w-4 h-4 text-indigo-600" />
                <span className="hidden md:inline">Riwayat Outlet</span>
              </button>
            )}

            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-800 leading-tight">{currentUser.name}</p>
                <p className="text-[11px] font-medium text-slate-500">{currentUser.role}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center border border-indigo-200">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition flex items-center gap-1.5 border border-rose-200/70"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* VIEW: POS CASHIER */}
      {currentRoute === 'pos' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Catalog */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari nama menu atau produk..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shrink-0">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>Stok Aktif: <strong className="text-slate-800">{currentOutlet.name}</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['Semua', 'Kopi', 'Non-Kopi', 'Makanan', 'Snack'].map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                        selectedCategory === cat ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Grid */}
              {products.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center flex flex-col items-center justify-center">
                  <ShoppingBag className="w-12 h-12 text-slate-300 mb-3" />
                  <h3 className="font-bold text-slate-800 text-base">Belum Ada Menu Produk</h3>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Database produk Anda masih kosong. Anda dapat menambahkan produk dan resep pertama Anda di panel Katalog Produk.
                  </p>
                  {currentUser.role === 'SUPERADMIN' && (
                    <button
                      type="button"
                      onClick={() => { setCurrentRoute('admin'); switchAdminTab('products'); }}
                      className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm transition"
                    >
                      Buka Katalog & Tambah Produk
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {products
                    .filter(p => p.active)
                    .filter(p => selectedCategory === 'Semua' || p.category === selectedCategory)
                    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase().trim()))
                    .map(prod => {
                      const stock = stocks[activeOutletId]?.[prod.id] || 0;
                      const inCart = cart.find(c => c.productId === prod.id);
                      const inCartQty = inCart ? inCart.qty : 0;
                      const isOutOfStock = stock <= 0;

                      return (
                        <div
                          key={prod.id}
                          onClick={() => !isOutOfStock && addToCart(prod.id)}
                          className={`group bg-white rounded-2xl border ${
                            isOutOfStock ? 'border-slate-200 opacity-60 cursor-not-allowed' : 'border-slate-200 hover:border-indigo-400 hover:shadow-md cursor-pointer'
                          } overflow-hidden transition flex flex-col justify-between`}
                        >
                          <div>
                            <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                              <img src={prod.image} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                              <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900/75 text-white">
                                {prod.category}
                              </span>
                              {isOutOfStock ? (
                                <span className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                                  <span className="px-2.5 py-1 rounded bg-rose-600 text-white text-[11px] font-bold uppercase">Stok Habis</span>
                                </span>
                              ) : (
                                <span className={`absolute bottom-2 right-2 text-[11px] font-bold px-2 py-0.5 rounded-lg ${stock <= 5 ? 'bg-amber-500 text-white' : 'bg-white/95 text-slate-800'}`}>
                                  Stok: {stock}
                                </span>
                              )}
                            </div>
                            <div className="p-3">
                              <h3 className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-2">{prod.name}</h3>
                            </div>
                          </div>

                          <div className="px-3 pb-3 pt-1 flex items-center justify-between">
                            <span className="font-extrabold text-indigo-600 text-xs sm:text-sm">{formatRupiah(prod.price)}</span>
                            {!isOutOfStock && (
                              <span className={`w-7 h-7 rounded-lg ${inCartQty > 0 ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-600'} flex items-center justify-center text-xs font-bold transition`}>
                                {inCartQty > 0 ? inCartQty : '+'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Shopping Cart */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:sticky lg:top-22 lg:max-h-[calc(100vh-6.5rem)]">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-indigo-600" />
                  <h2 className="font-bold text-slate-800 text-base">Keranjang Pesanan</h2>
                </div>
                {cart.length > 0 && (
                  <button type="button" onClick={() => setCart([])} className="text-xs text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-lg">
                    Kosongkan
                  </button>
                )}
              </div>

              <div className="p-4 flex-1 overflow-y-auto space-y-3 min-h-[220px] max-h-[380px] lg:max-h-none">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-8 text-slate-400">
                    <ShoppingBag className="w-8 h-8 text-slate-300 mb-2" />
                    <p className="text-xs font-semibold text-slate-500">Keranjang masih kosong</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.productId} className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 truncate">{item.name}</p>
                        <p className="text-[11px] text-slate-500">{formatRupiah(item.price)} x {item.qty}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button type="button" onClick={() => updateCartQty(item.productId, -1)} className="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-xs">-</button>
                        <span className="w-6 text-center text-xs font-bold text-slate-800">{item.qty}</span>
                        <button type="button" onClick={() => updateCartQty(item.productId, 1)} className="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold text-xs">+</button>
                      </div>
                      <div className="text-right min-w-[70px]">
                        <p className="text-xs font-extrabold text-slate-900">{formatRupiah(item.price * item.qty)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-4 bg-slate-50/80 border-t border-slate-200 rounded-b-2xl space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-slate-800">{formatRupiah(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>PPN (10%)</span>
                    <span className="font-medium text-slate-800">{formatRupiah(tax)}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                    <span className="font-bold text-slate-900 text-base">Total Tagihan</span>
                    <span className="font-extrabold text-indigo-600 text-xl">{formatRupiah(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => { setCashReceived(total); setActiveModal('modal-checkout'); }}
                  className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-sm transition flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  Proses Pembayaran
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* VIEW: SUPERADMIN DASHBOARD */}
      {currentRoute === 'admin' && (
        <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar */}
            <aside className="lg:w-64 shrink-0">
              <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm space-y-1">
                <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">PANEL SUPERADMIN</p>
                <button
                  type="button"
                  onClick={() => switchAdminTab('transactions')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    adminTab === 'transactions' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Receipt className="w-4 h-4" /> Transaksi & Omzet
                </button>
                <button
                  type="button"
                  onClick={() => switchAdminTab('stocks')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    adminTab === 'stocks' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Store className="w-4 h-4" /> Manajemen Stok Produk
                </button>
                <button
                  type="button"
                  onClick={() => switchAdminTab('ingredients')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    adminTab === 'ingredients' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Coffee className="w-4 h-4" /> Stok Bahan Baku
                </button>
                <button
                  type="button"
                  onClick={() => switchAdminTab('products')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    adminTab === 'products' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" /> Produk & Gambar
                </button>
                <button
                  type="button"
                  onClick={() => switchAdminTab('users')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    adminTab === 'users' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-4 h-4" /> User & Penugasan
                </button>
              </div>
            </aside>

            {/* Content Panel */}
            <div className="flex-1 min-w-0">
              {/* TAB 1: TRANSAKSI */}
              {adminTab === 'transactions' && (
                <section className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-bold uppercase text-slate-400">Total Omzet</span>
                      <p className="text-2xl font-extrabold text-slate-900 mt-2">
                        {formatRupiah(transactions.reduce((sum, t) => sum + Number(t.total), 0))}
                      </p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-bold uppercase text-slate-400">Jumlah Transaksi</span>
                      <p className="text-2xl font-extrabold text-slate-900 mt-2">{transactions.length} struk</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">Riwayat Transaksi Lintas Outlet</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Semua transaksi kasir tersimpan dan tercatat realtime</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={syncLocalTransactionsToSupabase}
                          className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition flex items-center gap-1.5 border border-indigo-200 shadow-2xs"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Sinkronkan ke Supabase</span>
                        </button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      {transactions.length === 0 ? (
                        <div className="py-12 text-center text-slate-400">
                          <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                          <p className="font-semibold text-slate-600 text-xs">Belum Ada Riwayat Transaksi</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Setiap struk penjualan dari kasir akan otomatis tercatat dan muncul di sini secara realtime.</p>
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                              <th className="py-3 px-4">ID Transaksi</th>
                              <th className="py-3 px-4">Waktu</th>
                              <th className="py-3 px-4">Outlet</th>
                              <th className="py-3 px-4">Kasir</th>
                              <th className="py-3 px-4">Metode</th>
                              <th className="py-3 px-4 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {transactions.map(tx => (
                              <tr key={tx.id} className="hover:bg-slate-50">
                                <td className="py-3 px-4 font-bold text-slate-900">{tx.id}</td>
                                <td className="py-3 px-4 text-slate-500">{formatDateTime(tx.timestamp || tx.created_at)}</td>
                                <td className="py-3 px-4 font-bold">{outlets.find(o => o.id === (tx.outletId || tx.outlet_id))?.name}</td>
                                <td className="py-3 px-4">{tx.cashierName || tx.cashier_name}</td>
                                <td className="py-3 px-4"><span className="px-2 py-0.5 rounded bg-slate-100">{tx.method}</span></td>
                                <td className="py-3 px-4 text-right font-bold text-indigo-600">{formatRupiah(tx.total)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* TAB 2: MANAJEMEN STOK PRODUK */}
              {adminTab === 'stocks' && (
                <section className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">Manajemen Stok Per Outlet</h3>
                        <p className="text-xs text-slate-500">Tambah stok masuk (+ Restock) atau lakukan koreksi stok langsung pada masing-masing cabang</p>
                      </div>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          value={filterStockSearch}
                          onChange={(e) => setFilterStockSearch(e.target.value)}
                          placeholder="Cari produk..."
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      {products.length === 0 ? (
                        <div className="py-12 text-center text-slate-400">
                          <Store className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                          <p className="font-semibold text-slate-600 text-xs">Belum Ada Produk</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Tambahkan produk baru terlebih dahulu di menu Produk & Gambar.</p>
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 uppercase font-bold text-slate-500">
                              <th className="py-3.5 px-4">PRODUK</th>
                              <th className="py-3.5 px-4">KATEGORI</th>
                              <th className="py-3.5 px-4 text-center bg-emerald-50/70 text-emerald-800">OUTLET 1 - PUSAT</th>
                              <th className="py-3.5 px-4 text-center bg-sky-50/70 text-sky-800">OUTLET 2 - TIMUR</th>
                              <th className="py-3.5 px-4 text-center bg-amber-50/70 text-amber-800">OUTLET 3 - BARAT</th>
                              <th className="py-3.5 px-4 text-center">TOTAL STOK</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {products
                              .filter(p => p.name.toLowerCase().includes(filterStockSearch.toLowerCase()))
                              .map(prod => {
                                const s1 = stocks.OUTLET_1?.[prod.id] || 0;
                                const s2 = stocks.OUTLET_2?.[prod.id] || 0;
                                const s3 = stocks.OUTLET_3?.[prod.id] || 0;
                                const totalStk = s1 + s2 + s3;

                                const renderPill = (qty: number, oId: string) => (
                                  <td className="py-3.5 px-4 text-center">
                                    <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/90 rounded-full px-3 py-1 shadow-2xs">
                                      <span className="font-bold text-xs min-w-[20px] text-slate-800">{qty}</span>
                                      <button
                                        type="button"
                                        onClick={() => { setStockModalData({ productId: prod.id, outletId: oId, mode: 'ADD', amount: 10, note: 'Restock masuk' }); setActiveModal('modal-stock'); }}
                                        className="w-5 h-5 rounded-full bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white flex items-center justify-center transition text-xs font-bold"
                                      >
                                        +
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => { setStockModalData({ productId: prod.id, outletId: oId, mode: 'EDIT', amount: qty, note: 'Stock opname' }); setActiveModal('modal-stock'); }}
                                        className="w-5 h-5 rounded-full bg-white hover:bg-indigo-600 text-slate-400 hover:text-white border border-slate-200 flex items-center justify-center transition"
                                      >
                                        <Pencil className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  </td>
                                );

                                return (
                                  <tr key={prod.id} className="hover:bg-slate-50/70 transition">
                                    <td className="py-3 px-4">
                                      <div className="flex items-center gap-3">
                                        <img src={prod.image} alt={prod.name} className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                                        <div>
                                          <p className="font-bold text-slate-800 text-xs sm:text-sm leading-tight">{prod.name}</p>
                                          <p className="text-[11px] text-slate-400 font-medium mt-0.5">{formatRupiah(prod.price)}</p>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="py-3 px-4 text-xs font-medium text-slate-600">{prod.category}</td>
                                    {renderPill(s1, 'OUTLET_1')}
                                    {renderPill(s2, 'OUTLET_2')}
                                    {renderPill(s3, 'OUTLET_3')}
                                    <td className="py-3 px-4 text-center font-extrabold text-indigo-700 text-xs sm:text-sm">{totalStk}</td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* TAB 3: STOK BAHAN BAKU */}
              {adminTab === 'ingredients' && (
                <section className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row justify-between items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-base">Manajemen Stok Bahan Baku (Raw Materials)</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 uppercase">SUPERADMIN ONLY</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">Kelola stok Espresso Beans, KSM, Creamer, Susu UHT, dan bahan baku lainnya per outlet</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={filterIngCat}
                          onChange={(e) => setFilterIngCat(e.target.value)}
                          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
                        >
                          <option value="ALL">Semua Kategori Bahan</option>
                          <option value="Kopi">Kopi</option>
                          <option value="Susu & Dairy">Susu & Dairy</option>
                          <option value="Pemanis & Sirup">Pemanis & Sirup</option>
                          <option value="Kemasan">Kemasan</option>
                        </select>

                        <div className="relative w-full sm:w-52">
                          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                          <input
                            type="text"
                            value={filterIngSearch}
                            onChange={(e) => setFilterIngSearch(e.target.value)}
                            placeholder="Cari bahan baku..."
                            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => { setIngEditData({ name: '', category: 'Kopi', unit: 'gram', min_stock: 500, initO1: 2000, initO2: 1500, initO3: 1500 }); setActiveModal('modal-ingredient'); }}
                          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5 shrink-0"
                        >
                          <Plus className="w-4 h-4" /> Tambah Bahan Baru
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      {ingredients.length === 0 ? (
                        <div className="py-12 text-center text-slate-400">
                          <Coffee className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                          <p className="font-semibold text-slate-600 text-xs">Belum Ada Data Bahan Baku</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">Klik tombol "+ Tambah Bahan Baru" di atas untuk mendaftarkan bahan seperti biji kopi, susu, cup, dll.</p>
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50/80 border-b border-slate-200 uppercase font-bold text-slate-500">
                              <th className="py-3.5 px-4">NAMA BAHAN BAKU</th>
                              <th className="py-3.5 px-4">KATEGORI & SATUAN</th>
                              <th className="py-3.5 px-4 text-center bg-emerald-50/70 text-emerald-800">OUTLET 1 - PUSAT</th>
                              <th className="py-3.5 px-4 text-center bg-sky-50/70 text-sky-800">OUTLET 2 - TIMUR</th>
                              <th className="py-3.5 px-4 text-center bg-amber-50/70 text-amber-800">OUTLET 3 - BARAT</th>
                              <th className="py-3.5 px-4 text-center">TOTAL SEMUA</th>
                              <th className="py-3.5 px-4 text-right">KELOLA BAHAN</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {ingredients
                              .filter(i => filterIngCat === 'ALL' || i.category === filterIngCat)
                              .filter(i => i.name.toLowerCase().includes(filterIngSearch.toLowerCase()))
                              .map(ing => {
                                const s1 = ingredientStocks.OUTLET_1?.[ing.id] || 0;
                                const s2 = ingredientStocks.OUTLET_2?.[ing.id] || 0;
                                const s3 = ingredientStocks.OUTLET_3?.[ing.id] || 0;
                                const totalIng = s1 + s2 + s3;

                                const renderIngPill = (qty: number, oId: string) => {
                                  const isLow = qty <= ing.min_stock;
                                  return (
                                    <td className="py-3.5 px-4 text-center">
                                      <div className={`inline-flex items-center gap-1.5 bg-slate-50 border ${isLow ? 'border-amber-400 bg-amber-50/50 text-amber-800' : 'border-slate-200/90'} rounded-full px-3 py-1 shadow-2xs`}>
                                        <span className={`font-bold text-xs min-w-[34px] ${isLow ? 'text-amber-700' : 'text-slate-800'}`}>
                                          {qty.toLocaleString('id-ID')}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => { setIngStockModalData({ ingId: ing.id, outletId: oId, mode: 'ADD', amount: ing.unit === 'gram' || ing.unit === 'ml' ? 1000 : 5, note: 'Restock bahan' }); setActiveModal('modal-ing-stock'); }}
                                          className="w-5 h-5 rounded-full bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white flex items-center justify-center transition text-xs font-bold"
                                        >
                                          +
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => { setIngStockModalData({ ingId: ing.id, outletId: oId, mode: 'EDIT', amount: qty, note: 'Stock opname bahan' }); setActiveModal('modal-ing-stock'); }}
                                          className="w-5 h-5 rounded-full bg-white hover:bg-indigo-600 text-slate-400 hover:text-white border border-slate-200 flex items-center justify-center transition"
                                        >
                                          <Pencil className="w-2.5 h-2.5" />
                                        </button>
                                      </div>
                                      {isLow && <p className="text-[10px] font-semibold text-amber-600 mt-0.5">Menipis</p>}
                                    </td>
                                  );
                                };

                                return (
                                  <tr key={ing.id} className="hover:bg-slate-50/70 transition">
                                    <td className="py-3 px-4">
                                      <p className="font-bold text-slate-800 text-xs sm:text-sm leading-tight">{ing.name}</p>
                                      <p className="text-[11px] text-slate-400 font-medium mt-0.5">Min. Alert: {ing.min_stock.toLocaleString('id-ID')} {ing.unit}</p>
                                    </td>
                                    <td className="py-3 px-4 text-xs font-medium text-slate-600">
                                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">{ing.category}</span>
                                      <span className="ml-1 text-xs font-bold text-indigo-600">({ing.unit})</span>
                                    </td>
                                    {renderIngPill(s1, 'OUTLET_1')}
                                    {renderIngPill(s2, 'OUTLET_2')}
                                    {renderIngPill(s3, 'OUTLET_3')}
                                    <td className="py-3 px-4 text-center">
                                      <span className="font-extrabold text-indigo-700 text-xs sm:text-sm">{totalIng.toLocaleString('id-ID')}</span>
                                      <span className="text-xs text-slate-500 font-medium ml-0.5">{ing.unit}</span>
                                    </td>
                                    <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() => { setIngEditData({ id: ing.id, name: ing.name, category: ing.category, unit: ing.unit, min_stock: ing.min_stock }); setActiveModal('modal-ingredient'); }}
                                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition"
                                      >
                                        Edit Info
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

                  {/* Log Mutasi */}
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                      <h4 className="font-bold text-slate-800 text-sm">Log Mutasi Stok Bahan Baku</h4>
                      <span className="text-[11px] text-slate-400">Riwayat restock & penyesuaian bahan</span>
                    </div>
                    <div className="overflow-x-auto max-h-64">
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
                            <tr key={log.id} className="hover:bg-slate-50 border-b border-slate-100">
                              <td className="py-2.5 px-4 text-slate-500">{formatDateTime(log.timestamp)}</td>
                              <td className="py-2.5 px-4 font-semibold text-slate-700">{outlets.find(o => o.id === log.outletId)?.name}</td>
                              <td className="py-2.5 px-4 font-medium text-slate-800">{log.ingredientName}</td>
                              <td className="py-2.5 px-4">
                                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${log.type.includes('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                  {log.type}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 font-bold text-slate-900">{log.delta}</td>
                              <td className="py-2.5 px-4 text-slate-500">{log.note}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              )}

              {/* TAB 4: PRODUK & GAMBAR */}
              {adminTab === 'products' && (
                <section className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">Katalog Master Produk & Gambar</h3>
                        <p className="text-xs text-slate-500">Tambah produk baru, ubah harga, kategori, atau ganti foto produk</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProductEditData({
                            name: '', category: 'Kopi', price: 22000, image: '', active: true, recipe: [],
                            initO1: 15, initO2: 10, initO3: 10
                          });
                          setActiveModal('modal-product');
                        }}
                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" /> Tambah Produk Baru
                      </button>
                    </div>

                    {products.length === 0 ? (
                      <div className="p-12 text-center flex flex-col items-center justify-center">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4 text-indigo-600">
                          <Package className="w-8 h-8" />
                        </div>
                        <h4 className="font-bold text-slate-800 text-base mb-1">Belum Ada Menu / Produk</h4>
                        <p className="text-xs text-slate-500 max-w-sm mb-5">
                          Katalog produk masih kosong. Klik tombol di bawah untuk menambahkan menu pertama Anda.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setProductEditData({
                              name: '', category: 'Kopi', price: 22000, image: '', active: true, recipe: [],
                              initO1: 15, initO2: 10, initO3: 10
                            });
                            setActiveModal('modal-product');
                          }}
                          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" /> Tambah Produk Sekarang
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                        {products.map(prod => (
                          <div key={prod.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between shadow-2xs">
                            <div>
                              <div className="relative h-44 bg-slate-100">
                                <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[11px] font-bold">
                                  {prod.category}
                                </span>
                                <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-bold ${prod.active ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'}`}>
                                  {prod.active ? 'Aktif' : 'Nonaktif'}
                                </span>
                              </div>
                              <div className="p-4 space-y-2.5">
                                <div>
                                  <h4 className="font-bold text-slate-900 text-sm leading-tight">{prod.name}</h4>
                                  <p className="text-indigo-600 font-extrabold text-base mt-0.5">{formatRupiah(prod.price)}</p>
                                </div>
                                <div className="pt-2 border-t border-slate-100">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">KOMPOSISI BAHAN BAKU:</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {prod.recipe && prod.recipe.length > 0 ? (
                                      prod.recipe.map((r, idx) => {
                                        const ing = ingredients.find(i => i.id === r.ingredientId);
                                        return ing ? (
                                          <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50/80 border border-amber-200/90 text-amber-950 text-[11px] font-medium">
                                            {ing.name}: <strong>{r.qty} {ing.unit}</strong>
                                          </span>
                                        ) : null;
                                      })
                                    ) : (
                                      <span className="text-[11px] text-slate-400 italic">Tidak terhubung ke bahan baku</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="px-4 pb-4 pt-2 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setProductEditData({
                                    id: prod.id, name: prod.name, category: prod.category, price: prod.price,
                                    image: prod.image, active: prod.active, recipe: prod.recipe || []
                                  });
                                  setActiveModal('modal-product');
                                }}
                                className="w-full py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                Edit Produk, Gambar & Resep
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* TAB 5: USER & PENUGASAN */}
              {adminTab === 'users' && (
                <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Manajemen Pengguna & Penugasan Outlet</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Atur akun Kasir per outlet, peran Superadmin, serta status aktif akun</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setUserEditData({
                          name: '',
                          username: '',
                          password: '',
                          role: 'KASIR',
                          outlet_id: outlets[0]?.id || 'OUTLET_1',
                          active: true
                        });
                        setActiveModal('modal-user');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2 shrink-0"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Tambah User Baru</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase font-bold text-[11px] tracking-wider">
                          <th className="py-3.5 px-5">NAMA LENGKAP</th>
                          <th className="py-3.5 px-5">USERNAME</th>
                          <th className="py-3.5 px-5">PERAN (ROLE)</th>
                          <th className="py-3.5 px-5">PENUGASAN OUTLET</th>
                          <th className="py-3.5 px-5">STATUS</th>
                          <th className="py-3.5 px-5 text-right">AKSI</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users.map(u => {
                          const isCurrent = currentUser?.id === u.id;
                          const outlet = outlets.find(o => o.id === u.outlet_id);

                          return (
                            <tr key={u.id} className="hover:bg-slate-50/80 transition">
                              <td className="py-3.5 px-5 font-bold text-slate-900">
                                <span>{u.name}</span>
                                {isCurrent && (
                                  <span className="ml-1.5 text-indigo-600 font-semibold">(Anda)</span>
                                )}
                              </td>
                              <td className="py-3.5 px-5 font-mono text-slate-600">{u.username}</td>
                              <td className="py-3.5 px-5">
                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  u.role === 'SUPERADMIN' 
                                    ? 'bg-indigo-100 text-indigo-700' 
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 font-medium">
                                {u.role === 'SUPERADMIN' ? (
                                  <span className="font-semibold text-indigo-600">Semua Outlet (Akses Penuh)</span>
                                ) : (
                                  <span className="text-slate-700">{outlet ? outlet.name : '-'}</span>
                                )}
                              </td>
                              <td className="py-3.5 px-5">
                                {u.active ? (
                                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600 text-xs">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                    Aktif
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 font-bold text-rose-500 text-xs">
                                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                                    Nonaktif
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUserEditData({
                                      id: u.id,
                                      name: u.name,
                                      username: u.username,
                                      password: '',
                                      role: u.role,
                                      outlet_id: u.outlet_id,
                                      active: u.active
                                    });
                                    setActiveModal('modal-user');
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition border border-slate-200"
                                >
                                  Edit
                                </button>
                                {!isCurrent && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleUserStatus(u)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                                      u.active
                                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                                    }`}
                                  >
                                    {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>
          </div>
        </main>
      )}

      {/* =====================================================================
          MODALS
          ===================================================================== */}

      {/* MODAL CHECKOUT */}
      {activeModal === 'modal-checkout' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Pembayaran Transaksi</h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-center">
                <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Total yang Harus Dibayar</p>
                <p className="text-3xl font-extrabold text-indigo-900 mt-1">{formatRupiah(total)}</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Metode Pembayaran</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Tunai', 'QRIS', 'Debit'] as const).map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                        paymentMethod === m ? 'border-2 border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {m === 'Tunai' ? <Banknote className="w-5 h-5" /> : m === 'QRIS' ? <QrCode className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {paymentMethod === 'Tunai' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Uang Diterima (Rp)</label>
                    <input
                      type="number"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(Number(e.target.value))}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-lg font-bold text-slate-900"
                    />
                  </div>
                  <div className="p-3 rounded-xl bg-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Kembalian</span>
                    <span className="text-base font-extrabold text-emerald-600">{formatRupiah(Math.max(0, cashReceived - total))}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleProcessCheckout}
                className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" /> Selesaikan & Cetak Struk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL RECEIPT */}
      {activeReceiptTx && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div id="printable-receipt" className="p-6 bg-white text-slate-800 font-mono text-xs space-y-4">
              <div className="text-center border-b border-dashed border-slate-300 pb-3">
                <h4 className="font-bold text-base text-slate-900 tracking-tight font-sans">Kodpen Coffee</h4>
                <p className="font-bold text-slate-700 mt-0.5">{outlets.find(o => o.id === (activeReceiptTx.outletId || activeReceiptTx.outlet_id))?.name}</p>
                <p className="text-[11px] text-slate-500">Jl. Jend. Sudirman No. 10</p>
              </div>

              <div className="space-y-1 text-[11px] border-b border-dashed border-slate-300 pb-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">No. Struk:</span>
                  <span className="font-bold">{activeReceiptTx.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Waktu:</span>
                  <span>{formatDateTime(activeReceiptTx.timestamp || activeReceiptTx.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kasir:</span>
                  <span>{activeReceiptTx.cashierName || activeReceiptTx.cashier_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Metode:</span>
                  <span className="font-bold">{activeReceiptTx.method}</span>
                </div>
              </div>

              <div className="space-y-2 border-b border-dashed border-slate-300 pb-3">
                {activeReceiptTx.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-start gap-2">
                    <div>
                      <p className="font-bold text-slate-800">{it.name}</p>
                      <p className="text-[10px] text-slate-500">{it.qty} x {formatRupiah(it.price)}</p>
                    </div>
                    <span className="font-bold">{formatRupiah(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span>{formatRupiah(activeReceiptTx.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">PPN (10%)</span>
                  <span>{formatRupiah(activeReceiptTx.tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-slate-900 pt-1 border-t border-slate-200">
                  <span>TOTAL</span>
                  <span>{formatRupiah(activeReceiptTx.total)}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">Dibayar</span>
                  <span>{formatRupiah(activeReceiptTx.paid)}</span>
                </div>
                <div className="flex justify-between font-bold text-emerald-700">
                  <span>Kembali</span>
                  <span>{formatRupiah(activeReceiptTx.change)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <Printer className="w-4 h-4" /> Cetak Struk
              </button>
              <button
                type="button"
                onClick={() => setActiveReceiptTx(null)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL STOCK PER OUTLET */}
      {activeModal === 'modal-stock' && stockModalData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {stockModalData.mode === 'ADD' ? 'Tambah Stok Masuk (+ Restock)' : 'Edit / Koreksi Stok Outlet'}
              </h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStock} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-xs text-slate-500">Produk: <strong className="text-slate-900">{products.find(p => p.id === stockModalData.productId)?.name}</strong></p>
                <p className="text-xs text-indigo-600 font-semibold">{outlets.find(o => o.id === stockModalData.outletId)?.name}</p>
                <p className="text-xs text-slate-600">Stok Saat Ini: <strong className="text-slate-900">{stocks[stockModalData.outletId]?.[stockModalData.productId] || 0}</strong> unit</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  {stockModalData.mode === 'ADD' ? 'Jumlah Penambahan Stok (+)' : 'Set Jumlah Stok Baru'}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={stockModalData.amount}
                  onChange={(e) => setStockModalData({ ...stockModalData, amount: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Catatan</label>
                <input
                  type="text"
                  value={stockModalData.note}
                  onChange={(e) => setStockModalData({ ...stockModalData, note: e.target.value })}
                  placeholder="Contoh: Restock pengiriman pagi..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs">Batal</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs">Simpan Perubahan Stok</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INGREDIENT STOCK */}
      {activeModal === 'modal-ing-stock' && ingStockModalData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {ingStockModalData.mode === 'ADD' ? 'Tambah Stok Bahan (+)' : 'Edit / Koreksi Stok Bahan'}
              </h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveIngredientStock} className="p-6 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="text-xs text-slate-500">Bahan: <strong className="text-slate-900">{ingredients.find(i => i.id === ingStockModalData.ingId)?.name}</strong></p>
                <p className="text-xs text-indigo-600 font-semibold">{outlets.find(o => o.id === ingStockModalData.outletId)?.name}</p>
                <p className="text-xs text-slate-600">Stok Saat Ini: <strong className="text-slate-900">{(ingredientStocks[ingStockModalData.outletId]?.[ingStockModalData.ingId] || 0).toLocaleString('id-ID')}</strong> {ingredients.find(i => i.id === ingStockModalData.ingId)?.unit}</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Jumlah</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={ingStockModalData.amount}
                  onChange={(e) => setIngStockModalData({ ...ingStockModalData, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-base font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Catatan</label>
                <input
                  type="text"
                  value={ingStockModalData.note}
                  onChange={(e) => setIngStockModalData({ ...ingStockModalData, note: e.target.value })}
                  placeholder="Keterangan..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs">Batal</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs">Simpan Stok Bahan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INGREDIENT DEFINITION */}
      {activeModal === 'modal-ingredient' && ingEditData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">{ingEditData.id ? 'Edit Informasi Bahan Baku' : 'Tambah Bahan Baku Baru'}</h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveIngredientDef} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nama Bahan Baku</label>
                <input
                  type="text"
                  required
                  value={ingEditData.name}
                  onChange={(e) => setIngEditData({ ...ingEditData, name: e.target.value })}
                  placeholder="Contoh: Espresso Beans (House Blend)"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Kategori</label>
                  <select
                    value={ingEditData.category}
                    onChange={(e) => setIngEditData({ ...ingEditData, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  >
                    <option value="Kopi">Kopi</option>
                    <option value="Susu & Dairy">Susu & Dairy</option>
                    <option value="Pemanis & Sirup">Pemanis & Sirup</option>
                    <option value="Kemasan">Kemasan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Satuan</label>
                  <select
                    value={ingEditData.unit}
                    onChange={(e) => setIngEditData({ ...ingEditData, unit: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  >
                    <option value="gram">gram (gr)</option>
                    <option value="kaleng">kaleng</option>
                    <option value="ml">ml</option>
                    <option value="liter">liter</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Min. Alert</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={ingEditData.min_stock}
                    onChange={(e) => setIngEditData({ ...ingEditData, min_stock: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {!ingEditData.id && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-2">
                  <p className="text-xs font-bold text-indigo-900">Stok Awal Bahan per Outlet</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Outlet 1</label>
                      <input
                        type="number"
                        min="0"
                        value={ingEditData.initO1}
                        onChange={(e) => setIngEditData({ ...ingEditData, initO1: parseInt(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Outlet 2</label>
                      <input
                        type="number"
                        min="0"
                        value={ingEditData.initO2}
                        onChange={(e) => setIngEditData({ ...ingEditData, initO2: parseInt(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Outlet 3</label>
                      <input
                        type="number"
                        min="0"
                        value={ingEditData.initO3}
                        onChange={(e) => setIngEditData({ ...ingEditData, initO3: parseInt(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs">Batal</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs">Simpan Bahan Baku</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRODUCT DEFINITION & RECIPE */}
      {activeModal === 'modal-product' && productEditData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">{productEditData.id ? 'Edit Produk, Gambar & Resep' : 'Tambah Produk Baru'}</h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nama Produk</label>
                <input
                  type="text"
                  required
                  value={productEditData.name}
                  onChange={(e) => setProductEditData({ ...productEditData, name: e.target.value })}
                  placeholder="Contoh: Kopi Susu Gula Aren"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Kategori</label>
                  <select
                    value={productEditData.category}
                    onChange={(e) => setProductEditData({ ...productEditData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                  >
                    <option value="Kopi">Kopi</option>
                    <option value="Non-Kopi">Non-Kopi</option>
                    <option value="Makanan">Makanan</option>
                    <option value="Snack">Snack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    min="500"
                    step="500"
                    required
                    value={productEditData.price}
                    onChange={(e) => setProductEditData({ ...productEditData, price: parseInt(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold"
                  />
                </div>
              </div>

              {/* Recipe BOM */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
                      Resep Bahan Baku (Otomatis Potong Stok)
                    </p>
                    <p className="text-[11px] text-amber-800/80">Bahan yang otomatis berkurang saat 1 porsi terjual di kasir</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (ingredients.length === 0) return showToast('Belum ada bahan baku terdaftar!', 'warning');
                      setProductEditData({
                        ...productEditData,
                        recipe: [...productEditData.recipe, { ingredientId: ingredients[0].id, qty: 10 }]
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Tambah Bahan
                  </button>
                </div>

                <div className="space-y-2">
                  {productEditData.recipe.map((r, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={r.ingredientId}
                        onChange={(e) => {
                          const updated = [...productEditData.recipe];
                          updated[idx].ingredientId = e.target.value;
                          setProductEditData({ ...productEditData, recipe: updated });
                        }}
                        className="flex-1 px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-semibold"
                      >
                        {ingredients.map(ing => (
                          <option key={ing.id} value={ing.id}>{ing.name} ({ing.unit})</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={r.qty}
                        onChange={(e) => {
                          const updated = [...productEditData.recipe];
                          updated[idx].qty = parseFloat(e.target.value) || 0;
                          setProductEditData({ ...productEditData, recipe: updated });
                        }}
                        className="w-24 px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setProductEditData({
                            ...productEditData,
                            recipe: productEditData.recipe.filter((_, i) => i !== idx)
                          });
                        }}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {!productEditData.id && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-2">
                  <p className="text-xs font-bold text-indigo-900">Stok Awal Produk Jadi per Outlet</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Outlet 1</label>
                      <input
                        type="number"
                        min="0"
                        value={productEditData.initO1}
                        onChange={(e) => setProductEditData({ ...productEditData, initO1: parseInt(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Outlet 2</label>
                      <input
                        type="number"
                        min="0"
                        value={productEditData.initO2}
                        onChange={(e) => setProductEditData({ ...productEditData, initO2: parseInt(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Outlet 3</label>
                      <input
                        type="number"
                        min="0"
                        value={productEditData.initO3}
                        onChange={(e) => setProductEditData({ ...productEditData, initO3: parseInt(e.target.value) || 0 })}
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Image Editor */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold uppercase text-slate-500">Gambar Produk</label>
                <div className="flex items-start gap-4">
                  <img src={productEditData.image || 'https://placehold.co/200x200'} alt="Preview" className="w-20 h-20 rounded-xl object-cover border border-slate-200 bg-slate-100" />
                  <div className="flex-1 space-y-2">
                    <input
                      type="url"
                      value={productEditData.image}
                      onChange={(e) => setProductEditData({ ...productEditData, image: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="prod-active"
                  checked={productEditData.active}
                  onChange={(e) => setProductEditData({ ...productEditData, active: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <label htmlFor="prod-active" className="text-xs font-semibold text-slate-700">Produk Aktif (Tampilkan di Kasir)</label>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setActiveModal(null)} className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs">Batal</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs">Simpan Produk & Resep</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL USER MANAGEMENT */}
      {activeModal === 'modal-user' && userEditData && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">
                {userEditData.id ? 'Edit Data & Penugasan User' : 'Tambah User Baru'}
              </h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={userEditData.name}
                  onChange={(e) => setUserEditData({ ...userEditData, name: e.target.value })}
                  placeholder="Contoh: Siti Aminah"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Username</label>
                <input
                  type="text"
                  required
                  value={userEditData.username}
                  onChange={(e) => setUserEditData({ ...userEditData, username: e.target.value })}
                  placeholder="Contoh: kasir1"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Password {userEditData.id && <span className="text-[11px] font-normal text-slate-400">(Kosongkan jika tidak diubah)</span>}
                </label>
                <input
                  type="password"
                  required={!userEditData.id}
                  value={userEditData.password || ''}
                  onChange={(e) => setUserEditData({ ...userEditData, password: e.target.value })}
                  placeholder={userEditData.id ? '••••••••' : 'Buat password login'}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Peran Hak Akses (Role)</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setUserEditData({ ...userEditData, role: 'KASIR', outlet_id: userEditData.outlet_id || 'OUTLET_1' })}
                    className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition ${
                      userEditData.role === 'KASIR'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-bold text-xs text-slate-900">KASIR</span>
                    <span className="text-[11px] text-slate-500">Akses POS outlet tertentu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUserEditData({ ...userEditData, role: 'SUPERADMIN', outlet_id: null })}
                    className={`p-3 rounded-xl border text-left flex flex-col gap-1 transition ${
                      userEditData.role === 'SUPERADMIN'
                        ? 'border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <span className="font-bold text-xs text-indigo-700">SUPERADMIN</span>
                    <span className="text-[11px] text-slate-500">Akses penuh semua outlet</span>
                  </button>
                </div>
              </div>

              {userEditData.role === 'KASIR' ? (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Penugasan Outlet</label>
                  <select
                    value={userEditData.outlet_id || 'OUTLET_1'}
                    onChange={(e) => setUserEditData({ ...userEditData, outlet_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {outlets.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs text-indigo-900 flex items-center gap-2">
                  <Award className="w-4 h-4 shrink-0 text-indigo-600" />
                  <span>Superadmin otomatis mengelola <strong>Semua Outlet (Akses Penuh)</strong>.</span>
                </div>
              )}

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={userEditData.active}
                    onChange={(e) => setUserEditData({ ...userEditData, active: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-xs font-semibold text-slate-700">Status Akun Aktif (Dapat login ke sistem)</span>
                </label>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition"
                >
                  Simpan User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SUPABASE CONFIG */}
      {activeModal === 'modal-supabase' && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-600" /> Konfigurasi Supabase
              </h3>
              <button type="button" onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!sbConfigInput.url || !sbConfigInput.key) return showToast('Harap isi URL dan Anon Key!', 'error');
                setSupabaseConfig(sbConfigInput.url, sbConfigInput.key);
                setIsCloudDb(true);
                setActiveModal(null);
                showToast('Koneksi Supabase tersimpan!', 'success');
                syncFromSupabase(true);
              }}
              className="p-6 space-y-4"
            >
              <p className="text-xs text-slate-500">
                Masukkan kredensial Supabase project Anda untuk mengaktifkan sinkronisasi database cloud.
              </p>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Project URL</label>
                <input
                  type="url"
                  required
                  value={sbConfigInput.url}
                  onChange={(e) => setSbConfigInput({ ...sbConfigInput, url: e.target.value })}
                  placeholder="https://xyz.supabase.co"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Anon Public Key</label>
                <textarea
                  rows={3}
                  required
                  value={sbConfigInput.key}
                  onChange={(e) => setSbConfigInput({ ...sbConfigInput, key: e.target.value })}
                  placeholder="eyJhbGciOi..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { clearSupabaseConfig(); setIsCloudDb(false); setActiveModal(null); showToast('Kembali ke mode lokal offline.', 'info'); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-rose-600 text-xs font-semibold"
                >
                  Reset Lokal
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs">
                  Hubungkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
