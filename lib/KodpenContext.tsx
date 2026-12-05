'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useRef, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { 
  Outlet, 
  User as UserType, 
  Role, 
  Product, 
  Ingredient, 
  Transaction, 
  CartItem, 
  IngredientLog,
  IngredientExpense,
  DraftOrder,
  Customer
} from '@/lib/types';
import { 
  SeedOutlets, 
  SeedUsers, 
  SeedProducts, 
  SeedIngredients, 
  SeedStocks, 
  SeedIngredientStocks, 
  SeedIngredientLogs 
} from '@/data/seed';
import { getSupabaseClient, setSupabaseConfig, clearSupabaseConfig } from '@/lib/supabase';

export const formatRupiah = (num: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num || 0);
};

export const formatDateTime = (iso: string): string => {
  if (!iso) return '-';
  try {
    const d = new Date(iso);
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return iso;
  }
};

interface KodpenContextType {
  currentUser: UserType | null;
  setCurrentUser: (u: UserType | null) => void;
  activeOutletId: string;
  setActiveOutletId: (id: string) => void;
  outlets: Outlet[];
  users: UserType[];
  products: Product[];
  ingredients: Ingredient[];
  stocks: Record<string, Record<string, number>>;
  ingredientStocks: Record<string, Record<string, number>>;
  ingredientLogs: IngredientLog[];
  ingredientExpenses: IngredientExpense[];
  ingredientCategories: string[];
  handleAddIngredientCategory: (cat: string) => void;
  handleDeleteIngredientCategory: (cat: string) => void;
  ingredientUnits: string[];
  handleAddIngredientUnit: (unit: string) => Promise<void>;
  handleEditIngredientUnit: (oldUnit: string, newUnit: string) => Promise<void>;
  handleDeleteIngredientUnit: (unit: string) => Promise<void>;
  transactions: Transaction[];
  customers: Customer[];
  activeLoyaltyCustomer: Customer | undefined;
  handleSaveCustomer: (data: { id?: string; name: string; phone?: string; purchaseCount?: number }) => Promise<void>;
  handleDeleteCustomer: (id: string) => Promise<void>;
  handleSyncCustomersFromHistory: () => Promise<void>;
  claimFreeAmericanoToCart: () => void;
  draftOrders: DraftOrder[];
  activeDraftId: string | null;
  customerName: string;
  setCustomerName: (name: string) => void;
  tableNumber: string;
  setTableNumber: (table: string) => void;
  handleSaveDraftOrder: (name?: string, table?: string) => Promise<boolean>;
  refreshDraftOrdersLightweight: (showNewToast?: boolean) => Promise<void>;
  submitCustomerDraftOrder: (data: {
    outletId: string;
    customerName: string;
    tableNumber: string;
    items: CartItem[];
    total: number;
  }) => Promise<{ ok: boolean; draft: DraftOrder; syncedToCloud: boolean }>;
  handleLoadDraftOrder: (draftId: string) => void;
  handleDeleteDraftOrder: (draftId: string) => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  updateCartQty: (productId: string, delta: number, isReward?: boolean) => void;
  removeFromCart: (productId: string, isReward?: boolean) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartTax: number;
  cartTotal: number;
  handleProcessCheckout: (method: 'Tunai' | 'QRIS', cashReceived: number, discount?: number) => Promise<Transaction | null>;
  handleSaveProduct: (data: any) => Promise<void>;
  handleDeleteProduct: (id: string) => Promise<void>;
  handleSaveIngredientDef: (data: any) => Promise<void>;
  handleBelanjaBahanBaku: (data: {
    name: string;
    category: string;
    unit: string;
    minStock: number;
    outletQtyMap: Record<string, number>;
    purchasePrice: number;
    purchaseOutletId: string;
    receiptImage?: string;
    note?: string;
  }) => Promise<void>;
  handleDeleteIngredientDef: (id: string) => Promise<void>;
  handleAdjustProductStock: (outletId: string, productId: string, delta: number) => Promise<void>;
  handleSetProductStock: (outletId: string, productId: string, newStock: number) => Promise<void>;
  handleAdjustIngredientStock: (
    outletId: string,
    ingredientId: string,
    delta: number,
    type: string,
    note?: string,
    purchasePrice?: number,
    receiptImage?: string
  ) => Promise<void>;
  handleSetIngredientStock: (outletId: string, ingredientId: string, newStock: number, note?: string) => Promise<void>;
  handleDeleteIngredientExpense: (id: string) => Promise<void>;
  fetchExpenseReceiptImage: (expenseId: string) => Promise<string | null>;
  handleSaveUser: (data: any) => Promise<void>;
  handleToggleUserStatus: (u: UserType) => Promise<void>;
  handleDeleteUser: (id: string) => Promise<void>;
  handleSaveOutlet: (data: { id?: string; code: string; name: string; address: string }) => Promise<void>;
  handleSaveOutletTables: (outletId: string, tables: string[]) => Promise<void>;
  handleLogout: () => void;
  authLoading: boolean;
  syncFromSupabase: (showNotify?: boolean) => Promise<void>;
  syncLocalTransactionsToSupabase: () => Promise<void>;
  isSyncing: boolean;
  isSupabaseConnected: boolean;
  toast: { message: string; type: 'success' | 'warning' | 'error' | 'info' } | null;
  showToast: (msg: string, type?: 'success' | 'warning' | 'error' | 'info') => void;
  activeReceiptTx: Transaction | null;
  setActiveReceiptTx: (tx: Transaction | null) => void;
  isSupabaseModalOpen: boolean;
  setIsSupabaseModalOpen: (open: boolean) => void;
}

const KodpenContext = createContext<KodpenContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'KODPEN_POS_STATE_V1';
const CURRENT_USER_KEY = 'KODPEN_CURRENT_USER';
const DEFAULT_INGREDIENT_CATEGORIES = [
  'Kopi',
  'Susu & Dairy',
  'Pemanis & Sirup',
  'Bubuk & Perasa',
  'Kemasan'
];
const DEFAULT_INGREDIENT_UNITS = ['gram', 'ml', 'kaleng', 'pcs', 'kg', 'liter'];
const DEFAULT_OUTLET_TABLES = ['1', '2', '3', '4', '5', '6', '7', '8'];

export function KodpenProvider({ children }: { children: ReactNode }) {
  const [outlets, setOutlets] = useState<Outlet[]>(SeedOutlets);
  const [users, setUsers] = useState<UserType[]>(SeedUsers);
  const [products, setProducts] = useState<Product[]>(SeedProducts);
  const [ingredients, setIngredients] = useState<Ingredient[]>(SeedIngredients);
  const [stocks, setStocks] = useState<Record<string, Record<string, number>>>(SeedStocks);
  const [ingredientStocks, setIngredientStocks] = useState<Record<string, Record<string, number>>>(SeedIngredientStocks);
  const [ingredientLogs, setIngredientLogs] = useState<IngredientLog[]>(SeedIngredientLogs);
  const [ingredientExpenses, setIngredientExpenses] = useState<IngredientExpense[]>([]);
  const [ingredientCategories, setIngredientCategories] = useState<string[]>(DEFAULT_INGREDIENT_CATEGORIES);
  const [ingredientUnits, setIngredientUnits] = useState<string[]>(DEFAULT_INGREDIENT_UNITS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [draftOrders, setDraftOrders] = useState<DraftOrder[]>([]);
  const [rewardDismissedKey, setRewardDismissedKey] = useState<string>('');
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState<string>('');
  const [tableNumber, setTableNumber] = useState<string>('');

  const [currentUser, setCurrentUserState] = useState<UserType | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const pathname = usePathname();
  const isPublicOrderRoute = pathname === '/order' || pathname.startsWith('/order/');
  const currentUserRef = useRef<UserType | null>(null);
  const draftOrdersRef = useRef<DraftOrder[]>([]);
  const realtimeReadyRef = useRef<boolean>(false);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    draftOrdersRef.current = draftOrders;
  }, [draftOrders]);

  const setCurrentUser = (u: UserType | null) => {
    setCurrentUserState(u);
    if (typeof window !== 'undefined') {
      if (u) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(u));
      } else {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    }
    if (u) {
      if (u.role === 'SUPERADMIN') {
        setActiveOutletId('ALL');
      } else if (u.outlet_id) {
        setActiveOutletId(u.outlet_id);
      }
    }
  };

  const [activeOutletId, setActiveOutletId] = useState<string>('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'warning' | 'error' | 'info' } | null>(null);
  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);

  const showToast = (message: string, type: 'success' | 'warning' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // 1. Initial Load from LocalStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      let loadedUser: UserType | null = null;
      const savedUser = localStorage.getItem(CURRENT_USER_KEY);
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser);
          if (parsedUser && parsedUser.id) {
            loadedUser = parsedUser;
            setCurrentUserState(parsedUser);
          }
        } catch (e) {}
      }

      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.outlets && Array.isArray(parsed.outlets) && parsed.outlets.length > 0) setOutlets(parsed.outlets);
          if (parsed.users) setUsers(parsed.users);
          if (parsed.products) setProducts(parsed.products);
          if (parsed.ingredients) setIngredients(parsed.ingredients);
          if (parsed.stocks) setStocks(parsed.stocks);
          if (parsed.ingredientStocks) setIngredientStocks(parsed.ingredientStocks);
          if (parsed.ingredientLogs) setIngredientLogs(parsed.ingredientLogs);
          if (parsed.ingredientExpenses) setIngredientExpenses(parsed.ingredientExpenses);
          if (parsed.ingredientCategories && Array.isArray(parsed.ingredientCategories)) {
            setIngredientCategories(parsed.ingredientCategories);
          }
          if (parsed.ingredientUnits && Array.isArray(parsed.ingredientUnits)) {
            setIngredientUnits(parsed.ingredientUnits);
          }
          if (parsed.transactions) setTransactions(parsed.transactions);
          if (parsed.customers && Array.isArray(parsed.customers)) setCustomers(parsed.customers);
          if (parsed.draftOrders) setDraftOrders(parsed.draftOrders);
          if (parsed.activeOutletId) setActiveOutletId(parsed.activeOutletId);
        } catch (e) {
          console.error('Error loading state from localStorage:', e);
        }
      }

      if (loadedUser && loadedUser.role !== 'SUPERADMIN' && loadedUser.outlet_id) {
        setActiveOutletId(loadedUser.outlet_id);
      }

      setAuthLoading(false);

      const isPublicOrderRoute = window.location.pathname.startsWith('/order');

      // Supabase initial test (skip full heavy admin sync on public customer /order page)
      const client = getSupabaseClient();
      if (client) {
        setIsSupabaseConnected(true);
        if (!isPublicOrderRoute) {
          syncFromSupabase(false);
        }
      }

      // Sync draft orders across same-browser tabs when testing locally without Supabase
      const handleStorageSync = (e: StorageEvent) => {
        if (e.key === LOCAL_STORAGE_KEY && e.newValue) {
          try {
            const nextParsed = JSON.parse(e.newValue);
            if (Array.isArray(nextParsed.draftOrders)) {
              const incomingList: DraftOrder[] = nextParsed.draftOrders;
              const existingIds = new Set(draftOrdersRef.current.map(d => d.id));
              const newlyAdded = incomingList.filter(d => !existingIds.has(d.id));
              draftOrdersRef.current = incomingList;
              setDraftOrders(incomingList);
              if (!window.location.pathname.startsWith('/order') && newlyAdded.length > 0) {
                const first = newlyAdded[0];
                const usr = currentUserRef.current;
                if (!usr || usr.role === 'SUPERADMIN' || usr.outlet_id === first.outletId) {
                  showToast(`Pesanan QR masuk: ${first.customerName} (Meja ${first.tableNumber})`, 'info');
                }
              }
            }
          } catch (err) {}
        }
      };
      window.addEventListener('storage', handleStorageSync);
      return () => window.removeEventListener('storage', handleStorageSync);
    }
  }, []);

  const patchLocalStorageField = (patch: Record<string, any>) => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ ...parsed, ...patch }));
    } catch (e) {}
  };

  const mergeIncomingDraftOrder = (incoming: DraftOrder, showNewToast: boolean = true) => {
    const alreadyExists = draftOrdersRef.current.some(d => d.id === incoming.id);
    if (alreadyExists) return;

    const next = [incoming, ...draftOrdersRef.current];
    draftOrdersRef.current = next;
    setDraftOrders(next);
    patchLocalStorageField({ draftOrders: next });

    const usr = currentUserRef.current;
    if (showNewToast && (!usr || usr.role === 'SUPERADMIN' || usr.outlet_id === incoming.outletId)) {
      showToast(`Pesanan QR masuk: ${incoming.customerName} (Meja ${incoming.tableNumber})`, 'info');
    }
  };

  // Ultra-lightweight draft sync: checks ONLY `id` column first (~2 bytes if unchanged)
  const isRefreshingDraftsRef = useRef<boolean>(false);
  const refreshDraftOrdersLightweight = async (showNewToast: boolean = true) => {
    if (isPublicOrderRoute || isRefreshingDraftsRef.current) return;
    const client = getSupabaseClient();
    if (!client) return;

    isRefreshingDraftsRef.current = true;
    try {
      const { data: idRows, error: idErr } = await client
        .from('draft_orders')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(50);

      if (idErr || !idRows) return;

      const remoteIds = idRows.map((r: any) => r.id).filter(Boolean);
      const remoteSet = new Set(remoteIds);
      const localSet = new Set(draftOrdersRef.current.map(d => d.id));

      const missingIds = remoteIds.filter((id: string) => !localSet.has(id));
      const hasRemovals = draftOrdersRef.current.some(d => !remoteSet.has(d.id));

      if (missingIds.length === 0 && !hasRemovals) return;

      let nextList = draftOrdersRef.current.filter(d => remoteSet.has(d.id));

      if (missingIds.length > 0) {
        const { data: newRows, error: fetchErr } = await client
          .from('draft_orders')
          .select('id, outlet_id, customer_name, table_number, items, total, created_at')
          .in('id', missingIds)
          .order('created_at', { ascending: false });

        if (!fetchErr && newRows && newRows.length > 0) {
          const mappedNew: DraftOrder[] = newRows.map((row: any) => ({
            id: row.id,
            outletId: row.outlet_id,
            customerName: row.customer_name,
            tableNumber: row.table_number,
            items: Array.isArray(row.items) ? row.items : [],
            total: Number(row.total) || 0,
            createdAt: row.created_at || new Date().toISOString()
          }));

          const existingSet = new Set(nextList.map(d => d.id));
          const trulyNew = mappedNew.filter(d => !existingSet.has(d.id));
          nextList = [...trulyNew, ...nextList];

          if (showNewToast && trulyNew.length > 0) {
            const usr = currentUserRef.current;
            const relevant = trulyNew.find(
              d => !usr || usr.role === 'SUPERADMIN' || usr.outlet_id === d.outletId
            );
            if (relevant) {
              showToast(
                trulyNew.length > 1
                  ? `${trulyNew.length} pesanan QR baru masuk ke Draft!`
                  : `Pesanan QR masuk: ${relevant.customerName} (Meja ${relevant.tableNumber})`,
                'info'
              );
            }
          }
        }
      }

      draftOrdersRef.current = nextList;
      setDraftOrders(nextList);
      patchLocalStorageField({ draftOrders: nextList });
    } catch (e) {
      // Ignore transient network errors silently
    } finally {
      isRefreshingDraftsRef.current = false;
    }
  };

  // Lightweight Realtime listener (Broadcast + DB changes for live QR orders & deletes)
  useEffect(() => {
    if (isPublicOrderRoute) return;
    const client = getSupabaseClient();
    if (!client || !isSupabaseConnected) return;

    const channel = client
      .channel('kodpen-db-deletes')
      .on('broadcast', { event: 'new_qr_draft' }, (msg: any) => {
        const row = msg?.payload;
        if (!row || !row.id) return;
        mergeIncomingDraftOrder(
          {
            id: row.id,
            outletId: row.outletId || row.outlet_id,
            customerName: row.customerName || row.customer_name,
            tableNumber: row.tableNumber || row.table_number,
            items: Array.isArray(row.items) ? row.items : [],
            total: Number(row.total) || 0,
            createdAt: row.createdAt || row.created_at || new Date().toISOString()
          },
          true
        );
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'transactions' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setTransactions(prev => {
          const next = prev.filter(tx => tx.id !== deletedId);
          patchLocalStorageField({ transactions: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'ingredient_expenses' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setIngredientExpenses(prev => {
          const next = prev.filter(ex => ex.id !== deletedId);
          patchLocalStorageField({ ingredientExpenses: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'products' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setProducts(prev => {
          const next = prev.filter(p => p.id !== deletedId);
          patchLocalStorageField({ products: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'ingredients' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setIngredients(prev => {
          const next = prev.filter(i => i.id !== deletedId);
          patchLocalStorageField({ ingredients: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'outlets' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setOutlets(prev => {
          const next = prev.filter(o => o.id !== deletedId);
          patchLocalStorageField({ outlets: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'app_users' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setUsers(prev => {
          const next = prev.filter(u => u.id !== deletedId);
          patchLocalStorageField({ users: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'draft_orders' }, (payload: any) => {
        const row = payload?.new;
        if (!row || !row.id) return;
        mergeIncomingDraftOrder(
          {
            id: row.id,
            outletId: row.outlet_id,
            customerName: row.customer_name,
            tableNumber: row.table_number,
            items: Array.isArray(row.items) ? row.items : [],
            total: Number(row.total) || 0,
            createdAt: row.created_at || new Date().toISOString()
          },
          true
        );
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'draft_orders' }, (payload: any) => {
        const row = payload?.new;
        if (!row || !row.id) return;
        const updated: DraftOrder = {
          id: row.id,
          outletId: row.outlet_id,
          customerName: row.customer_name,
          tableNumber: row.table_number,
          items: Array.isArray(row.items) ? row.items : [],
          total: Number(row.total) || 0,
          createdAt: row.created_at || new Date().toISOString()
        };
        setDraftOrders(prev => {
          const exists = prev.some(d => d.id === updated.id);
          const next = exists ? prev.map(d => (d.id === updated.id ? updated : d)) : [updated, ...prev];
          patchLocalStorageField({ draftOrders: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'draft_orders' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setDraftOrders(prev => {
          const next = prev.filter(d => d.id !== deletedId);
          patchLocalStorageField({ draftOrders: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'ingredient_categories' }, (payload: any) => {
        const deletedName = payload?.old?.name;
        if (!deletedName) return;
        setIngredientCategories(prev => {
          const next = prev.filter(c => c !== deletedName);
          patchLocalStorageField({ ingredientCategories: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'ingredient_units' }, (payload: any) => {
        const deletedName = payload?.old?.name;
        if (!deletedName) return;
        setIngredientUnits(prev => {
          const next = prev.filter(u => u !== deletedName);
          patchLocalStorageField({ ingredientUnits: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'customers' }, (payload: any) => {
        const row = payload?.new;
        if (!row || !row.id) return;
        const incoming: Customer = {
          id: row.id,
          name: row.name,
          phone: row.phone || '',
          purchaseCount: Number(row.purchase_count) || 0,
          totalTransactions: Number(row.total_transactions) || 0,
          rewardsRedeemed: Number(row.rewards_redeemed) || 0,
          lastPurchaseAt: row.last_purchase_at || undefined,
          createdAt: row.created_at || undefined
        };
        setCustomers(prev => {
          if (prev.some(c => c.id === incoming.id)) return prev;
          const next = [incoming, ...prev];
          patchLocalStorageField({ customers: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'customers' }, (payload: any) => {
        const row = payload?.new;
        if (!row || !row.id) return;
        const updated: Customer = {
          id: row.id,
          name: row.name,
          phone: row.phone || '',
          purchaseCount: Number(row.purchase_count) || 0,
          totalTransactions: Number(row.total_transactions) || 0,
          rewardsRedeemed: Number(row.rewards_redeemed) || 0,
          lastPurchaseAt: row.last_purchase_at || undefined,
          createdAt: row.created_at || undefined
        };
        setCustomers(prev => {
          const exists = prev.some(c => c.id === updated.id);
          const next = exists ? prev.map(c => (c.id === updated.id ? updated : c)) : [updated, ...prev];
          patchLocalStorageField({ customers: next });
          return next;
        });
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'customers' }, (payload: any) => {
        const deletedId = payload?.old?.id;
        if (!deletedId) return;
        setCustomers(prev => {
          const next = prev.filter(c => c.id !== deletedId);
          patchLocalStorageField({ customers: next });
          return next;
        });
      })
      .subscribe((status: string) => {
        realtimeReadyRef.current = status === 'SUBSCRIBED';
      });

    return () => {
      realtimeReadyRef.current = false;
      client.removeChannel(channel);
    };
  }, [isSupabaseConnected, isPublicOrderRoute]);

  // Ultra-lightweight auto-refresh fallback (only when tab visible & POS logged in; checks ID-only)
  useEffect(() => {
    if (isPublicOrderRoute || !isSupabaseConnected || !currentUser) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled) return;
      if (timer) clearTimeout(timer);
      // 20s safety net if Realtime SUBSCRIBED, 5s fast lightweight check if Realtime inactive
      const delayMs = realtimeReadyRef.current ? 20000 : 5000;
      timer = setTimeout(async () => {
        if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
          await refreshDraftOrdersLightweight(true);
        }
        scheduleNext();
      }, delayMs);
    };

    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        refreshDraftOrdersLightweight(true);
        scheduleNext();
      } else if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    // Initial check on POS entry & start smart timer
    refreshDraftOrdersLightweight(false);
    scheduleNext();

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [isSupabaseConnected, isPublicOrderRoute, currentUser?.id]);

  // Persist State Locally
  const saveStateLocally = (overrides?: Partial<{
    outlets: Outlet[];
    users: UserType[];
    products: Product[];
    ingredients: Ingredient[];
    stocks: Record<string, Record<string, number>>;
    ingredientStocks: Record<string, Record<string, number>>;
    ingredientLogs: IngredientLog[];
    ingredientExpenses: IngredientExpense[];
    ingredientCategories: string[];
    ingredientUnits: string[];
    transactions: Transaction[];
    customers: Customer[];
    draftOrders: DraftOrder[];
    activeOutletId: string;
  }>) => {
    if (typeof window === 'undefined') return;
    try {
      const stateToSave = {
        outlets: overrides?.outlets || outlets,
        users: overrides?.users || users,
        products: overrides?.products || products,
        ingredients: overrides?.ingredients || ingredients,
        stocks: overrides?.stocks || stocks,
        ingredientStocks: overrides?.ingredientStocks || ingredientStocks,
        ingredientLogs: overrides?.ingredientLogs || ingredientLogs,
        ingredientExpenses: overrides?.ingredientExpenses || ingredientExpenses,
        ingredientCategories: overrides?.ingredientCategories || ingredientCategories,
        ingredientUnits: overrides?.ingredientUnits || ingredientUnits,
        transactions: overrides?.transactions || transactions,
        customers: overrides?.customers || customers,
        draftOrders: overrides?.draftOrders || draftOrders,
        activeOutletId: overrides?.activeOutletId || activeOutletId,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error('Error saving state to localStorage:', e);
    }
  };

  // Sync from Supabase (Lightweight parallel queries & DB as source of truth)
  const syncFromSupabase = async (showNotify: boolean = true) => {
    const client = getSupabaseClient();
    if (!client) {
      setIsSupabaseConnected(false);
      if (showNotify) showToast('Supabase belum terhubung!', 'warning');
      return;
    }

    setIsSyncing(true);
    try {
      // Fetch core tables in parallel (lightweight column selects & limits)
      const [
        { data: sbOutlets, error: outletErr },
        { data: sbUsers, error: userErr },
        { data: sbProducts, error: prodErr },
        { data: sbIngredients, error: ingErr },
        { data: sbProdStocks, error: prodStockErr },
        { data: sbIngStocks, error: ingStockErr },
        { data: sbLogs, error: logErr },
        { data: sbTxs, error: txErr },
        { data: sbDrafts, error: draftErr },
        { data: sbCategories, error: catErr },
        { data: sbUnits, error: unitErr },
        { data: sbCustomers, error: custErr }
      ] = await Promise.all([
        client.from('outlets').select('*').order('id', { ascending: true }),
        client.from('app_users').select('id, name, username, password, role, outlet_id, active'),
        client.from('products').select('*'),
        client.from('ingredients').select('id, name, category, unit, min_stock'),
        client.from('product_stocks').select('outlet_id, product_id, stock'),
        client.from('ingredient_stocks').select('outlet_id, ingredient_id, stock'),
        client.from('ingredient_mutation_logs').select('id, outlet_id, ingredient_id, ingredient_name, type, delta, note, created_at').order('created_at', { ascending: false }).limit(100),
        client.from('transactions').select('*').order('created_at', { ascending: false }).limit(150),
        client.from('draft_orders').select('*').order('created_at', { ascending: false }).limit(100),
        client.from('ingredient_categories').select('name').order('name', { ascending: true }),
        client.from('ingredient_units').select('name').order('name', { ascending: true }),
        client.from('customers').select('id, name, phone, purchase_count, total_transactions, rewards_redeemed, last_purchase_at, created_at').order('last_purchase_at', { ascending: false }).limit(300)
      ]);

      // Fetch ingredient_expenses WITHOUT heavy receipt_image base64 blob
      let sbExpenses: any[] | null = null;
      let expErr: any = null;
      const expRes = await client
        .from('ingredient_expenses')
        .select('id, outlet_id, ingredient_id, ingredient_name, qty_note, amount, has_receipt, created_by, note, created_at')
        .order('created_at', { ascending: false })
        .limit(150);
      if (expRes.error && /column|schema cache/i.test(expRes.error.message || '')) {
        const fallbackExp = await client
          .from('ingredient_expenses')
          .select('id, outlet_id, ingredient_id, ingredient_name, qty_note, amount, created_by, note, created_at')
          .order('created_at', { ascending: false })
          .limit(150);
        sbExpenses = fallbackExp.data;
        expErr = fallbackExp.error;
      } else {
        sbExpenses = expRes.data;
        expErr = expRes.error;
      }

      const localPatch: any = {};

      if (!outletErr && sbOutlets && sbOutlets.length > 0) {
        const mappedOutlets: Outlet[] = sbOutlets.map((o: any) => {
          const localMatch = outlets.find(lo => lo.id === o.id);
          return {
            id: o.id,
            code: o.code || o.id,
            name: o.name || 'Outlet',
            address: o.address || '',
            tables: Array.isArray(o.tables) && o.tables.length > 0
              ? o.tables
              : (localMatch?.tables && localMatch.tables.length > 0 ? localMatch.tables : DEFAULT_OUTLET_TABLES)
          };
        });
        setOutlets(mappedOutlets);
        localPatch.outlets = mappedOutlets;
      }

      if (!userErr && sbUsers !== null) {
        setUsers(sbUsers);
        localPatch.users = sbUsers;
      }

      if (!prodErr && sbProducts !== null) {
        const mappedProducts: Product[] = sbProducts.map((p: any) => {
          const localMatch = products.find(lp => lp.id === p.id);
          return {
            id: p.id,
            name: p.name,
            category: p.category,
            addOnCategory: p.add_on_category ?? localMatch?.addOnCategory ?? '',
            outletIds:
              Array.isArray(p.outlet_ids) && p.outlet_ids.length > 0
                ? p.outlet_ids
                : localMatch?.outletIds || ['ALL'],
            price: Number(p.price) || 0,
            image: p.image || '',
            recipe: p.recipe || [],
            active: p.active ?? true,
          };
        });
        setProducts(mappedProducts);
        localPatch.products = mappedProducts;
      }

      if (!ingErr && sbIngredients !== null) {
        setIngredients(sbIngredients);
        localPatch.ingredients = sbIngredients;
      }

      if (!prodStockErr && sbProdStocks !== null) {
        const mappedStocks: Record<string, Record<string, number>> = {};
        sbProdStocks.forEach((item: any) => {
          if (!mappedStocks[item.outlet_id]) mappedStocks[item.outlet_id] = {};
          mappedStocks[item.outlet_id][item.product_id] = Number(item.stock) || 0;
        });
        setStocks(mappedStocks);
        localPatch.stocks = mappedStocks;
      }

      if (!ingStockErr && sbIngStocks !== null) {
        const mappedIngStocks: Record<string, Record<string, number>> = {};
        sbIngStocks.forEach((item: any) => {
          if (!mappedIngStocks[item.outlet_id]) mappedIngStocks[item.outlet_id] = {};
          mappedIngStocks[item.outlet_id][item.ingredient_id] = Number(item.stock) || 0;
        });
        setIngredientStocks(mappedIngStocks);
        localPatch.ingredientStocks = mappedIngStocks;
      }

      if (!logErr && sbLogs !== null) {
        const mappedLogs: IngredientLog[] = sbLogs.map((l: any) => ({
          id: l.id,
          outletId: l.outlet_id,
          ingredientId: l.ingredient_id,
          ingredientName: l.ingredient_name,
          type: l.type,
          delta: l.delta,
          timestamp: l.created_at,
          note: l.note || ''
        }));
        setIngredientLogs(mappedLogs);
        localPatch.ingredientLogs = mappedLogs;
      }

      // Only query transaction_items if any fetched transaction lacks inline JSONB items (saves egress!)
      if (!txErr && sbTxs !== null) {
        const missingItemTxIds = sbTxs
          .filter((t: any) => !t.items || !Array.isArray(t.items) || t.items.length === 0)
          .map((t: any) => t.id);

        const itemsByTx: Record<string, CartItem[]> = {};
        if (missingItemTxIds.length > 0) {
          const { data: sbTxItems } = await client
            .from('transaction_items')
            .select('transaction_id, product_id, product_name, price, qty')
            .in('transaction_id', missingItemTxIds);
          if (sbTxItems) {
            sbTxItems.forEach((it: any) => {
              if (!itemsByTx[it.transaction_id]) itemsByTx[it.transaction_id] = [];
              itemsByTx[it.transaction_id].push({
                productId: it.product_id || '',
                name: it.product_name || 'Produk',
                price: Number(it.price) || 0,
                qty: Number(it.qty) || 1
              });
            });
          }
        }

        const mappedTxs: Transaction[] = sbTxs.map((t: any) => ({
          id: t.id,
          outletId: t.outlet_id,
          cashierId: t.cashier_id,
          cashierName: t.cashier_name,
          customerName: t.customer_name || '',
          tableNumber: t.table_number || '',
          subtotal: Number(t.subtotal) || 0,
          discount: Number(t.discount) || 0,
          tax: Number(t.tax) || 0,
          total: Number(t.total) || 0,
          method: t.method || 'Tunai',
          paid: Number(t.paid) || Number(t.total) || 0,
          change: Number(t.change) || 0,
          items: (t.items && Array.isArray(t.items) && t.items.length > 0)
            ? t.items
            : (itemsByTx[t.id] || []),
          timestamp: t.created_at
        }));

        // DB is source of truth: rows deleted in DB disappear in web & localStorage
        setTransactions(mappedTxs);
        localPatch.transactions = mappedTxs;
      }

      if (!draftErr && sbDrafts !== null) {
        const mappedDrafts: DraftOrder[] = sbDrafts.map((d: any) => ({
          id: d.id,
          outletId: d.outlet_id,
          customerName: d.customer_name,
          tableNumber: d.table_number,
          items: d.items || [],
          total: Number(d.total) || 0,
          createdAt: d.created_at
        }));
        setDraftOrders(mappedDrafts);
        localPatch.draftOrders = mappedDrafts;
      }

      if (!catErr && sbCategories && sbCategories.length > 0) {
        const mappedCats = sbCategories.map((c: any) => c.name).filter(Boolean);
        setIngredientCategories(mappedCats);
        localPatch.ingredientCategories = mappedCats;
      }

      if (!unitErr && sbUnits && sbUnits.length > 0) {
        const mappedUnits = sbUnits.map((u: any) => u.name).filter(Boolean);
        setIngredientUnits(mappedUnits);
        localPatch.ingredientUnits = mappedUnits;
      }

      if (!custErr && sbCustomers !== null) {
        const mappedCustomers: Customer[] = sbCustomers.map((c: any) => ({
          id: c.id,
          name: c.name,
          phone: c.phone || '',
          purchaseCount: Number(c.purchase_count) || 0,
          totalTransactions: Number(c.total_transactions) || 0,
          rewardsRedeemed: Number(c.rewards_redeemed) || 0,
          lastPurchaseAt: c.last_purchase_at || undefined,
          createdAt: c.created_at || undefined
        }));
        setCustomers(mappedCustomers);
        localPatch.customers = mappedCustomers;
      }

      if (!expErr && sbExpenses !== null) {
        const mappedExp: IngredientExpense[] = sbExpenses.map((ex: any) => {
          const cached = ingredientExpenses.find(prevEx => prevEx.id === ex.id);
          return {
            id: ex.id,
            outletId: ex.outlet_id || 'OUTLET_1',
            ingredientId: ex.ingredient_id || undefined,
            ingredientName: ex.ingredient_name || 'Bahan Baku',
            qtyNote: ex.qty_note || '',
            amount: Number(ex.amount) || 0,
            receiptImage: cached?.receiptImage || '',
            hasReceipt: Boolean(ex.has_receipt ?? cached?.hasReceipt ?? cached?.receiptImage),
            createdBy: ex.created_by || 'Admin',
            note: ex.note || '',
            timestamp: ex.created_at || new Date().toISOString()
          };
        });
        setIngredientExpenses(mappedExp);
        localPatch.ingredientExpenses = mappedExp;
      }

      saveStateLocally(localPatch);
      setIsSupabaseConnected(true);
      if (showNotify) showToast('Database Supabase berhasil disinkronkan!', 'success');
    } catch (err: any) {
      console.error('Supabase Sync Error:', err);
      if (showNotify) showToast('Gagal sinkronisasi Supabase: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // Shared helper to upsert a single transaction & its items cleanly to Supabase
  const upsertTransactionToSupabase = async (
    client: any,
    tx: {
      id: string;
      outletId: string;
      cashierId: string;
      cashierName: string;
      customerName?: string | null;
      tableNumber?: string | null;
      subtotal: number;
      discount?: number;
      tax: number;
      total: number;
      method: string;
      paid: number;
      change: number;
      items: CartItem[];
      timestamp: string;
    }
  ): Promise<{ ok: boolean; error?: string }> => {
    const baseRow = {
      id: tx.id,
      outlet_id: tx.outletId || 'OUTLET_1',
      cashier_id: tx.cashierId || 'USR_1',
      cashier_name: tx.cashierName || 'Kasir',
      subtotal: Number(tx.subtotal) || 0,
      tax: Number(tx.tax) || 0,
      total: Number(tx.total) || 0,
      method: tx.method || 'Tunai',
      created_at: tx.timestamp || new Date().toISOString()
    };

    const fullRow = {
      ...baseRow,
      customer_name: tx.customerName || null,
      table_number: tx.tableNumber || null,
      discount: Number(tx.discount) || 0,
      paid: Number(tx.paid) || Number(tx.total) || 0,
      change: Number(tx.change) || 0,
      items: tx.items || []
    };

    let { error } = await client.from('transactions').upsert(fullRow, { onConflict: 'id' });

    // If an older DB table lacks paid/change/items columns, retry with core columns
    if (error && /column|schema cache/i.test(error.message || '')) {
      const retry = await client.from('transactions').upsert(baseRow, { onConflict: 'id' });
      error = retry.error;
    }

    if (error) {
      return { ok: false, error: error.message };
    }

    // Insert transaction_items if not already present for this transaction_id
    if (tx.items && tx.items.length > 0) {
      const { data: existingItems } = await client
        .from('transaction_items')
        .select('id')
        .eq('transaction_id', tx.id)
        .limit(1);

      if (!existingItems || existingItems.length === 0) {
        const itemRows = tx.items.map(it => ({
          transaction_id: tx.id,
          product_id: it.productId || (it as any).product_id || null,
          product_name: it.name || (it as any).product_name || 'Produk',
          price: Number(it.price) || 0,
          qty: Number(it.qty) || 1,
          subtotal: (Number(it.price) || 0) * (Number(it.qty) || 1)
        }));

        const { error: itemErr } = await client.from('transaction_items').insert(itemRows);
        if (itemErr) {
          // If an old FK on product_id rejects an unsynced product, retry with null product_id
          if (/foreign key/i.test(itemErr.message || '')) {
            const safeRows = itemRows.map(r => ({ ...r, product_id: null }));
            await client.from('transaction_items').insert(safeRows);
          } else {
            return { ok: false, error: itemErr.message };
          }
        }
      }
    }

    return { ok: true };
  };

  // Sync Local Master Data & Transactions to Supabase (Batch Upsert Backup)
  const syncLocalTransactionsToSupabase = async () => {
    const client = getSupabaseClient();
    if (!client) {
      showToast('Supabase belum terhubung!', 'warning');
      setIsSupabaseModalOpen(true);
      return;
    }

    setIsSyncing(true);
    try {
      await Promise.all([
        outlets.length > 0
          ? client.from('outlets').upsert(
              outlets.map(o => ({ id: o.id, code: o.code, name: o.name, address: o.address })),
              { onConflict: 'id' }
            )
          : Promise.resolve(),
        ingredientCategories.length > 0
          ? client.from('ingredient_categories').upsert(
              ingredientCategories.map(name => ({ name })),
              { onConflict: 'name' }
            )
          : Promise.resolve(),
        ingredientUnits.length > 0
          ? client.from('ingredient_units').upsert(
              ingredientUnits.map(name => ({ name })),
              { onConflict: 'name' }
            )
          : Promise.resolve(),
        users.length > 0
          ? client.from('app_users').upsert(
              users.map(u => ({
                id: u.id,
                name: u.name,
                username: u.username,
                password: u.password || 'admin123',
                role: u.role,
                outlet_id: u.outlet_id,
                active: u.active
              })),
              { onConflict: 'id' }
            )
          : Promise.resolve(),
        ingredients.length > 0
          ? client.from('ingredients').upsert(
              ingredients.map(ing => ({
                id: ing.id,
                name: ing.name,
                category: ing.category,
                unit: ing.unit,
                min_stock: ing.min_stock ?? ing.minStock ?? 0
              })),
              { onConflict: 'id' }
            )
          : Promise.resolve(),
        customers.length > 0
          ? client.from('customers').upsert(
              customers.map(c => ({
                id: c.id,
                name: c.name,
                phone: c.phone || null,
                purchase_count: c.purchaseCount || 0,
                total_transactions: c.totalTransactions || 0,
                rewards_redeemed: c.rewardsRedeemed || 0,
                last_purchase_at: c.lastPurchaseAt || null,
                created_at: c.createdAt || new Date().toISOString()
              })),
              { onConflict: 'id' }
            )
          : Promise.resolve()
      ]);

      if (products.length > 0) {
        const prodRows = products.map(p => ({
          id: p.id,
          name: p.name,
          category: p.category,
          add_on_category: p.addOnCategory || null,
          outlet_ids: p.outletIds || ['ALL'],
          price: p.price,
          image: p.image,
          recipe: p.recipe || [],
          active: p.active
        }));
        const { error: prodErr } = await client.from('products').upsert(prodRows, { onConflict: 'id' });
        if (prodErr && /column|schema cache/i.test(prodErr.message || '')) {
          await client.from('products').upsert(
            products.map(p => ({
              id: p.id,
              name: p.name,
              category: p.category,
              price: p.price,
              image: p.image,
              recipe: p.recipe || [],
              active: p.active
            })),
            { onConflict: 'id' }
          );
        }
      }

      let syncedCount = 0;
      let failCount = 0;
      let lastError = '';

      for (const tx of transactions) {
        const res = await upsertTransactionToSupabase(client, {
          id: tx.id,
          outletId: tx.outletId || (tx as any).outlet_id || 'OUTLET_1',
          cashierId: tx.cashierId || (tx as any).cashier_id || 'USR_1',
          cashierName: tx.cashierName || (tx as any).cashier_name || 'Kasir',
          customerName: tx.customerName || (tx as any).customer_name || null,
          tableNumber: tx.tableNumber || (tx as any).table_number || null,
          subtotal: Number(tx.subtotal) || 0,
          discount: Number(tx.discount) || 0,
          tax: Number(tx.tax) || 0,
          total: Number(tx.total) || 0,
          method: tx.method || 'Tunai',
          paid: Number(tx.paid) || Number(tx.total) || 0,
          change: Number(tx.change) || 0,
          items: tx.items || [],
          timestamp: tx.timestamp || (tx as any).created_at || new Date().toISOString()
        });

        if (res.ok) {
          syncedCount++;
        } else {
          failCount++;
          lastError = res.error || 'Unknown error';
        }
      }

      if (failCount > 0) {
        showToast(`Gagal sinkron ${failCount} transaksi: ${lastError}. Jalankan ulang supabase_schema.sql di SQL Editor!`, 'error');
      } else {
        showToast(`Backup selesai! ${syncedCount} transaksi & seluruh menu tersimpan di Supabase.`, 'success');
      }
      await syncFromSupabase(false);
    } catch (err: any) {
      showToast('Gagal sinkronisasi transaksi: ' + err.message, 'error');
    } finally {
      setIsSyncing(false);
    }
  };

  // Loyalty Match (Pelanggan 9x -> Ke-10 Gratis Kopi Americano)
  const activeLoyaltyCustomer = useMemo(() => {
    const norm = customerName.trim().toLowerCase();
    if (!norm) return undefined;
    return customers.find(c => c.name.trim().toLowerCase() === norm);
  }, [customerName, customers]);

  const findAmericanoProduct = (outletId: string) => {
    const posId = outletId === 'ALL' ? (outlets[0]?.id || 'OUTLET_1') : outletId;
    return (
      products.find(p => {
        const matchesOutlet =
          !p.outletIds ||
          p.outletIds.length === 0 ||
          p.outletIds.includes('ALL') ||
          p.outletIds.includes(posId);
        return p.active && matchesOutlet && p.name.toLowerCase().includes('americano');
      }) || products.find(p => p.active && p.name.toLowerCase().includes('americano'))
    );
  };

  useEffect(() => {
    setRewardDismissedKey('');
  }, [customerName]);

  useEffect(() => {
    const isEligible = Boolean(
      activeLoyaltyCustomer &&
      activeLoyaltyCustomer.purchaseCount >= 9 &&
      rewardDismissedKey !== activeLoyaltyCustomer.id
    );

    setCart(prev => {
      const hasReward = prev.some(i => i.isReward);
      if (!isEligible) {
        if (!hasReward) return prev;
        return prev.filter(i => !i.isReward);
      }
      if (hasReward || prev.length === 0) return prev;

      const americano = findAmericanoProduct(activeOutletId);
      const baseName = americano?.name || 'Kopi Americano';
      const rewardLabel = `${baseName} (Gratis Ke-10)`;

      const paidIdx = prev.findIndex(
        i =>
          !i.isReward &&
          (i.productId === americano?.id || i.name.toLowerCase().includes('americano'))
      );

      if (paidIdx >= 0) {
        const paidItem = prev[paidIdx];
        const rewardItem: CartItem = {
          productId: paidItem.productId,
          name: rewardLabel,
          category: paidItem.category || 'Kopi',
          addOnCategory: paidItem.addOnCategory || '',
          price: 0,
          qty: 1,
          isReward: true
        };
        if (paidItem.qty <= 1) {
          return prev.map((it, idx) => (idx === paidIdx ? rewardItem : it));
        }
        return prev
          .map((it, idx) => (idx === paidIdx ? { ...it, qty: it.qty - 1 } : it))
          .concat(rewardItem);
      }

      return [
        ...prev,
        {
          productId: americano?.id || 'REWARD_AMERICANO',
          name: rewardLabel,
          category: americano?.category || 'Kopi',
          addOnCategory: americano?.addOnCategory || '',
          price: 0,
          qty: 1,
          isReward: true
        }
      ];
    });
  }, [activeLoyaltyCustomer, rewardDismissedKey, cart.length, products, activeOutletId]);

  const claimFreeAmericanoToCart = () => {
    if (!activeLoyaltyCustomer || activeLoyaltyCustomer.purchaseCount < 9) return;
    setRewardDismissedKey('');
    setCart(prev => {
      if (prev.some(i => i.isReward)) return prev;
      const americano = findAmericanoProduct(activeOutletId);
      const baseName = americano?.name || 'Kopi Americano';
      return [
        ...prev,
        {
          productId: americano?.id || 'REWARD_AMERICANO',
          name: `${baseName} (Gratis Ke-10)`,
          category: americano?.category || 'Kopi',
          addOnCategory: americano?.addOnCategory || '',
          price: 0,
          qty: 1,
          isReward: true
        }
      ];
    });
    showToast('Gratis Kopi Americano (Ke-10) ditambahkan ke keranjang!', 'success');
  };

  // Cart Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }, [cart]);

  const cartTax = 0;
  const cartTotal = cartSubtotal;

  // Cart Mutators
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product.id && !i.isReward);
      if (existing) {
        return prev.map(i =>
          i.productId === product.id && !i.isReward
            ? {
                ...i,
                qty: i.qty + 1,
                category: i.category || product.category,
                addOnCategory: i.addOnCategory || product.addOnCategory,
              }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          addOnCategory: product.addOnCategory,
          price: product.price,
          qty: 1,
        },
      ];
    });
    showToast(`Ditambahkan ke keranjang: ${product.name}`, 'info');
  };

  const updateCartQty = (productId: string, delta: number, isReward: boolean = false) => {
    if (isReward && delta > 0) return;
    setCart(prev => {
      return prev.map(item => {
        if (item.productId === productId && Boolean(item.isReward) === Boolean(isReward)) {
          const newQty = item.qty + delta;
          if (newQty <= 0 && item.isReward && activeLoyaltyCustomer) {
            setRewardDismissedKey(activeLoyaltyCustomer.id);
          }
          return newQty > 0 ? { ...item, qty: newQty } : null;
        }
        return item;
      }).filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (productId: string, isReward: boolean = false) => {
    if (isReward && activeLoyaltyCustomer) {
      setRewardDismissedKey(activeLoyaltyCustomer.id);
    }
    setCart(prev =>
      prev.filter(
        i => !(i.productId === productId && Boolean(i.isReward) === Boolean(isReward))
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setActiveDraftId(null);
    setCustomerName('');
    setTableNumber('');
    setRewardDismissedKey('');
  };

  // Draft Orders Mutators
  const handleSaveDraftOrder = async (nameArg?: string, tableArg?: string): Promise<boolean> => {
    if (cart.length === 0) {
      showToast('Keranjang masih kosong!', 'warning');
      return false;
    }

    const finalCustomer = (nameArg ?? customerName).trim();
    const finalTable = (tableArg ?? tableNumber).trim();

    if (!finalCustomer || !finalTable) {
      showToast('Isi Nama Pelanggan dan Nomor Meja terlebih dahulu!', 'warning');
      return false;
    }

    const posOutletId = activeOutletId === 'ALL' ? (outlets[0]?.id || 'OUTLET_1') : activeOutletId;
    const draftId = activeDraftId || `DRF-${Date.now()}`;
    const draftCreatedAt = new Date().toISOString();

    const draftObj: DraftOrder = {
      id: draftId,
      outletId: posOutletId,
      customerName: finalCustomer,
      tableNumber: finalTable,
      items: cart,
      total: cartTotal,
      createdAt: draftCreatedAt
    };

    const existingIdx = draftOrders.findIndex(d => d.id === draftId);
    const updatedDrafts = existingIdx >= 0
      ? draftOrders.map(d => (d.id === draftId ? draftObj : d))
      : [draftObj, ...draftOrders];

    setDraftOrders(updatedDrafts);
    clearCart();
    saveStateLocally({ draftOrders: updatedDrafts });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('draft_orders').upsert({
          id: draftObj.id,
          outlet_id: draftObj.outletId,
          customer_name: draftObj.customerName,
          table_number: draftObj.tableNumber,
          items: draftObj.items,
          total: draftObj.total,
          created_at: draftObj.createdAt
        });
      } catch (e) {}
    }

    showToast(`Draft "${finalCustomer}" (Meja ${finalTable}) disimpan!`, 'success');
    return true;
  };

  const submitCustomerDraftOrder = async (data: {
    outletId: string;
    customerName: string;
    tableNumber: string;
    items: CartItem[];
    total: number;
  }): Promise<{ ok: boolean; draft: DraftOrder; syncedToCloud: boolean }> => {
    const draftObj: DraftOrder = {
      id: `DRF-QR-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      outletId: data.outletId || outlets[0]?.id || 'OUTLET_1',
      customerName: data.customerName.trim(),
      tableNumber: data.tableNumber.trim(),
      items: data.items,
      total: Number(data.total) || 0,
      createdAt: new Date().toISOString()
    };

    setDraftOrders(prev => {
      const next = [draftObj, ...prev];
      patchLocalStorageField({ draftOrders: next });
      return next;
    });

    let syncedToCloud = false;
    const client = getSupabaseClient();
    if (client) {
      try {
        const { error } = await client.from('draft_orders').insert({
          id: draftObj.id,
          outlet_id: draftObj.outletId,
          customer_name: draftObj.customerName,
          table_number: draftObj.tableNumber,
          items: draftObj.items,
          total: draftObj.total,
          created_at: draftObj.createdAt
        });
        if (!error) {
          syncedToCloud = true;
          // Push instant lightweight Realtime Broadcast so cashier POS receives without waiting
          try {
            const bChannel = client.channel('kodpen-db-deletes');
            bChannel.subscribe((status: string) => {
              if (status === 'SUBSCRIBED') {
                bChannel
                  .send({
                    type: 'broadcast',
                    event: 'new_qr_draft',
                    payload: draftObj
                  })
                  .finally(() => {
                    client.removeChannel(bChannel);
                  });
              }
            });
            setTimeout(() => {
              try {
                client.removeChannel(bChannel);
              } catch (e) {}
            }, 4000);
          } catch (e) {}
        }
      } catch (e) {}
    }

    return { ok: true, draft: draftObj, syncedToCloud };
  };

  const handleLoadDraftOrder = (draftId: string) => {
    const found = draftOrders.find(d => d.id === draftId);
    if (!found) return;
    setCart(found.items || []);
    setCustomerName(found.customerName || '');
    setTableNumber(found.tableNumber || '');
    setActiveDraftId(found.id);
    showToast(`Draft "${found.customerName}" (Meja ${found.tableNumber}) masuk ke Keranjang Pesanan!`, 'info');
  };

  const handleDeleteDraftOrder = async (draftId: string) => {
    const updatedDrafts = draftOrders.filter(d => d.id !== draftId);
    setDraftOrders(updatedDrafts);
    if (activeDraftId === draftId) {
      setActiveDraftId(null);
    }
    saveStateLocally({ draftOrders: updatedDrafts });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('draft_orders').delete().eq('id', draftId);
      } catch (e) {}
    }

    showToast('Draft pesanan dihapus.', 'info');
  };

  // Calculate BOM Ingredients Requirement
  const calculateBOMRequirement = (itemsToBuy: CartItem[]) => {
    const required: { [ingId: string]: { ingredientId: string; name: string; qty: number; unit: string } } = {};
    itemsToBuy.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod && prod.recipe) {
        prod.recipe.forEach(r => {
          const ing = ingredients.find(i => i.id === r.ingredientId);
          if (ing) {
            const totalRequired = r.qty * item.qty;
            if (!required[r.ingredientId]) {
              required[r.ingredientId] = {
                ingredientId: r.ingredientId,
                name: ing.name,
                qty: totalRequired,
                unit: ing.unit
              };
            } else {
              required[r.ingredientId].qty += totalRequired;
            }
          }
        });
      }
    });
    return Object.values(required);
  };

  // Process Checkout
  const handleProcessCheckout = async (paymentMethod: 'Tunai' | 'QRIS', cashReceived: number, discount: number = 0): Promise<Transaction | null> => {
    if (cart.length === 0) {
      showToast('Keranjang masih kosong!', 'warning');
      return null;
    }

    if (!currentUser) {
      showToast('Silakan login terlebih dahulu!', 'warning');
      return null;
    }

    const subtotal = cartSubtotal;
    const safeDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
    const tax = cartTax;
    const total = Math.max(0, subtotal - safeDiscount);

    if (paymentMethod === 'Tunai' && cashReceived < total) {
      showToast(`Uang tunai kurang! Minimal: ${formatRupiah(total)}`, 'warning');
      return null;
    }

    const change = paymentMethod === 'Tunai' ? cashReceived - total : 0;
    const requiredIngredients = calculateBOMRequirement(cart);

    const posOutletId = activeOutletId === 'ALL' ? (outlets[0]?.id || 'OUTLET_1') : activeOutletId;

    // Validate Ingredient Stock
    const currentOutletIngStocks = ingredientStocks[posOutletId] || {};
    for (const req of requiredIngredients) {
      const available = currentOutletIngStocks[req.ingredientId] || 0;
      if (available < req.qty) {
        showToast(`Stok bahan "${req.name}" di outlet ini tidak mencukupi (Tersedia: ${available} ${req.unit}, Dibutuhkan: ${req.qty} ${req.unit})`, 'error');
        return null;
      }
    }

    const client = getSupabaseClient();
    const txId = `TRX-${Date.now()}`;
    const txTimestamp = new Date().toISOString();
    const finalCustomerName = customerName.trim() || null;
    const finalTableNumber = tableNumber.trim() || null;
    const payload = {
      id: txId,
      outletId: posOutletId,
      cashierId: currentUser.id,
      cashierName: currentUser.name,
      customerName: finalCustomerName,
      tableNumber: finalTableNumber,
      subtotal,
      discount: safeDiscount,
      tax,
      total,
      method: paymentMethod,
      paid: paymentMethod === 'Tunai' ? cashReceived : total,
      change,
      items: cart,
      requiredIngredients
    };

    if (client) {
      let rpcErrMsg = '';
      try {
        const { data, error } = await client.rpc('process_pos_transaction', { payload });
        if (error) {
          rpcErrMsg = error.message;
        } else {
          // Ensure customer_name, table_number & discount are also updated even if DB still has older RPC version
          if (finalCustomerName || finalTableNumber || safeDiscount > 0) {
            await client
              .from('transactions')
              .update({ customer_name: finalCustomerName, table_number: finalTableNumber, discount: safeDiscount })
              .eq('id', data?.transactionId || txId);
          }
          const newTx = finalizeCheckout(data?.transactionId || txId, payload, txTimestamp);
          showToast('Transaksi berhasil dicatat ke Supabase Cloud!', 'success');
          return newTx;
        }
      } catch (err: any) {
        rpcErrMsg = err?.message || 'RPC error';
      }

      // Direct fallback insert to transactions & transaction_items
      const res = await upsertTransactionToSupabase(client, {
        id: txId,
        outletId: posOutletId,
        cashierId: currentUser.id,
        cashierName: currentUser.name,
        customerName: finalCustomerName,
        tableNumber: finalTableNumber,
        subtotal,
        discount: safeDiscount,
        tax,
        total,
        method: paymentMethod,
        paid: paymentMethod === 'Tunai' ? cashReceived : total,
        change,
        items: cart,
        timestamp: txTimestamp
      });

      if (res.ok) {
        // Deduct product & ingredient stocks in Supabase as well
        for (const item of cart) {
          if (!item.productId || item.productId === 'REWARD_AMERICANO') continue;
          const nextProdStock = Math.max(0, (stocks[posOutletId]?.[item.productId] || 0) - item.qty);
          await client.from('product_stocks').upsert({
            outlet_id: posOutletId,
            product_id: item.productId,
            stock: nextProdStock
          });
        }
        for (const req of requiredIngredients) {
          const nextIngStock = Math.max(0, (ingredientStocks[posOutletId]?.[req.ingredientId] || 0) - req.qty);
          await client.from('ingredient_stocks').upsert({
            outlet_id: posOutletId,
            ingredient_id: req.ingredientId,
            stock: nextIngStock
          });
        }

        const newTx = finalizeCheckout(txId, payload, txTimestamp);
        showToast('Transaksi berhasil disimpan ke Supabase!', 'success');
        return newTx;
      }

      const newTx = finalizeCheckout(txId, payload, txTimestamp);
      showToast(`Tersimpan lokal (Supabase error: ${res.error || rpcErrMsg})`, 'warning');
      return newTx;
    }

    // Fallback: Local (Supabase not connected)
    const newTx = finalizeCheckout(txId, payload, txTimestamp);
    showToast('Transaksi berhasil dicatat (Mode Lokal)!', 'info');
    return newTx;
  };

  const finalizeCheckout = (txId: string, payload: any, txTimestamp?: string): Transaction => {
    const posOutletId = payload.outletId || (activeOutletId === 'ALL' ? (outlets[0]?.id || 'OUTLET_1') : activeOutletId);

    // 1. Deduct Product Stocks
    const newStocks = { ...stocks };
    if (!newStocks[posOutletId]) newStocks[posOutletId] = {};
    cart.forEach(item => {
      if (!item.productId || item.productId === 'REWARD_AMERICANO') return;
      newStocks[posOutletId][item.productId] = Math.max(0, (newStocks[posOutletId][item.productId] || 0) - item.qty);
    });
    setStocks(newStocks);

    // 2. Deduct Ingredient Stocks
    const newIStocks = { ...ingredientStocks };
    if (!newIStocks[posOutletId]) newIStocks[posOutletId] = {};
    payload.requiredIngredients.forEach((ing: any) => {
      newIStocks[posOutletId][ing.ingredientId] = Math.max(0, (newIStocks[posOutletId][ing.ingredientId] || 0) - ing.qty);
    });
    setIngredientStocks(newIStocks);

    const newTx: Transaction = {
      ...payload,
      id: txId,
      customerName: customerName.trim() || undefined,
      tableNumber: tableNumber.trim() || undefined,
      timestamp: txTimestamp || new Date().toISOString()
    };
    const updatedTxs = [newTx, ...transactions];
    setTransactions(updatedTxs);

    // 3. Auto-register / Update Customer Loyalty Count (9x beli -> ke-10 gratis Kopi Americano)
    let updatedCustomers = customers;
    const cleanCustName = customerName.trim();
    if (cleanCustName) {
      const txItems: CartItem[] = payload.items || cart;
      const redeemedFreeAmericano = txItems.some(i => i.isReward);
      const normName = cleanCustName.toLowerCase();
      const existingIdx = customers.findIndex(c => c.name.trim().toLowerCase() === normName);
      const nowIso = newTx.timestamp || new Date().toISOString();

      let targetCustomer: Customer;
      if (existingIdx >= 0) {
        const existing = customers[existingIdx];
        const wasEligible = existing.purchaseCount >= 9;
        const nextCount =
          redeemedFreeAmericano && wasEligible
            ? Math.max(0, existing.purchaseCount - 9)
            : existing.purchaseCount + 1;
        targetCustomer = {
          ...existing,
          purchaseCount: nextCount,
          totalTransactions: (existing.totalTransactions || 0) + 1,
          rewardsRedeemed:
            redeemedFreeAmericano && wasEligible
              ? (existing.rewardsRedeemed || 0) + 1
              : existing.rewardsRedeemed || 0,
          lastPurchaseAt: nowIso
        };
        updatedCustomers = customers.map((c, idx) => (idx === existingIdx ? targetCustomer : c));
      } else {
        targetCustomer = {
          id: `CUST-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
          name: cleanCustName,
          phone: '',
          purchaseCount: 1,
          totalTransactions: 1,
          rewardsRedeemed: 0,
          lastPurchaseAt: nowIso,
          createdAt: nowIso
        };
        updatedCustomers = [targetCustomer, ...customers];
      }

      setCustomers(updatedCustomers);
      const client = getSupabaseClient();
      if (client) {
        client
          .from('customers')
          .upsert(
            {
              id: targetCustomer.id,
              name: targetCustomer.name,
              phone: targetCustomer.phone || null,
              purchase_count: targetCustomer.purchaseCount,
              total_transactions: targetCustomer.totalTransactions,
              rewards_redeemed: targetCustomer.rewardsRedeemed,
              last_purchase_at: targetCustomer.lastPurchaseAt || nowIso,
              created_at: targetCustomer.createdAt || nowIso
            },
            { onConflict: 'id' }
          )
          .then(() => {});
      }
    }

    let updatedDrafts = draftOrders;
    if (activeDraftId) {
      updatedDrafts = draftOrders.filter(d => d.id !== activeDraftId);
      setDraftOrders(updatedDrafts);
      const client = getSupabaseClient();
      if (client) {
        client.from('draft_orders').delete().eq('id', activeDraftId).then(() => {});
      }
    }

    clearCart();
    setActiveReceiptTx(newTx);
    saveStateLocally({
      stocks: newStocks,
      ingredientStocks: newIStocks,
      transactions: updatedTxs,
      customers: updatedCustomers,
      draftOrders: updatedDrafts
    });
    return newTx;
  };

  // Product Mutators
  const handleSaveProduct = async (data: any) => {
    const cleanOutletIds: string[] =
      Array.isArray(data.outletIds) && data.outletIds.length > 0
        ? data.outletIds
        : ['ALL'];
    const cleanAddOnCat =
      data.category === 'Add Ons' ? (data.addOnCategory || 'Kopi') : '';

    let updatedProducts: Product[];
    let nextStocks = stocks;
    let savedProd: Product;

    if (data.id) {
      savedProd = {
        id: data.id,
        name: data.name,
        category: data.category,
        addOnCategory: cleanAddOnCat,
        outletIds: cleanOutletIds,
        price: Number(data.price) || 0,
        image:
          data.image ||
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80',
        active: data.active ?? true,
        recipe: data.recipe || [],
      };
      updatedProducts = products.map(p => (p.id === data.id ? savedProd : p));
    } else {
      savedProd = {
        id: `PRD_${Date.now()}`,
        name: data.name,
        category: data.category,
        addOnCategory: cleanAddOnCat,
        outletIds: cleanOutletIds,
        price: Number(data.price) || 0,
        image:
          data.image ||
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80',
        active: data.active ?? true,
        recipe: data.recipe || [],
      };
      updatedProducts = [savedProd, ...products];

      // Init stocks
      const newStocks = { ...stocks };
      outlets.forEach(o => {
        if (!newStocks[o.id]) newStocks[o.id] = {};
        newStocks[o.id][savedProd.id] = Number(data[`initO${o.code.replace('O-', '')}`]) || 0;
      });
      nextStocks = newStocks;
      setStocks(newStocks);
    }
    setProducts(updatedProducts);

    const client = getSupabaseClient();
    if (client) {
      try {
        const baseRow = {
          id: savedProd.id,
          name: savedProd.name,
          category: savedProd.category,
          price: savedProd.price,
          image: savedProd.image,
          active: savedProd.active,
          recipe: savedProd.recipe,
        };
        const fullRow = {
          ...baseRow,
          outlet_ids: cleanOutletIds,
          add_on_category: cleanAddOnCat || null,
        };

        let { error } = await client.from('products').upsert(fullRow, { onConflict: 'id' });
        if (error && /column|schema cache/i.test(error.message || '')) {
          await client.from('products').upsert(baseRow, { onConflict: 'id' });
        }

        if (!data.id) {
          for (const o of outlets) {
            const initialQty = Number(data[`initO${o.code.replace('O-', '')}`]) || 0;
            await client.from('product_stocks').upsert({
              outlet_id: o.id,
              product_id: savedProd.id,
              stock: initialQty,
            });
          }
        }
      } catch (e) {}
    }

    saveStateLocally({ products: updatedProducts, stocks: nextStocks });
    showToast(`Produk "${data.name}" berhasil disimpan!`, 'success');
  };

  const handleDeleteProduct = async (id: string) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('products').delete().eq('id', id);
        await client.from('product_stocks').delete().eq('product_id', id);
      } catch (e) {}
    }

    saveStateLocally({ products: updated });
    showToast('Produk berhasil dihapus!', 'info');
  };

  // Helper to record ingredient purchase expense (Dashboard Keuangan)
  const recordIngredientExpense = async (params: {
    outletId: string;
    ingredientId?: string;
    ingredientName: string;
    qtyNote: string;
    amount: number;
    receiptImage?: string;
    note?: string;
  }): Promise<IngredientExpense[]> => {
    const hasReceiptFlag = Boolean(params.receiptImage);
    const newExp: IngredientExpense = {
      id: `EXP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      outletId: params.outletId || 'OUTLET_1',
      ingredientId: params.ingredientId,
      ingredientName: params.ingredientName,
      qtyNote: params.qtyNote,
      amount: Number(params.amount) || 0,
      receiptImage: params.receiptImage || '',
      hasReceipt: hasReceiptFlag,
      createdBy: currentUser?.name || 'Admin',
      note: params.note || 'Pembelian Bahan Baku',
      timestamp: new Date().toISOString()
    };

    const updatedExpenses = [newExp, ...ingredientExpenses];
    setIngredientExpenses(updatedExpenses);

    const client = getSupabaseClient();
    if (client) {
      try {
        const baseExpRow = {
          id: newExp.id,
          outlet_id: newExp.outletId,
          ingredient_id: newExp.ingredientId || null,
          ingredient_name: newExp.ingredientName,
          qty_note: newExp.qtyNote,
          amount: newExp.amount,
          receipt_image: newExp.receiptImage || null,
          created_by: newExp.createdBy,
          note: newExp.note || '',
          created_at: newExp.timestamp
        };
        const { error } = await client.from('ingredient_expenses').insert({
          ...baseExpRow,
          has_receipt: hasReceiptFlag
        });
        if (error && /column|schema cache/i.test(error.message || '')) {
          await client.from('ingredient_expenses').insert(baseExpRow);
        }
      } catch (e) {}
    }

    return updatedExpenses;
  };

  const fetchExpenseReceiptImage = async (expenseId: string): Promise<string | null> => {
    const cached = ingredientExpenses.find(e => e.id === expenseId);
    if (cached?.receiptImage) return cached.receiptImage;

    const client = getSupabaseClient();
    if (!client) return null;
    try {
      const { data } = await client
        .from('ingredient_expenses')
        .select('receipt_image')
        .eq('id', expenseId)
        .single();
      const img = data?.receipt_image || null;
      if (img) {
        setIngredientExpenses(prev =>
          prev.map(e => (e.id === expenseId ? { ...e, receiptImage: img, hasReceipt: true } : e))
        );
      }
      return img;
    } catch {
      return null;
    }
  };

  const handleDeleteIngredientExpense = async (id: string) => {
    const updated = ingredientExpenses.filter(e => e.id !== id);
    setIngredientExpenses(updated);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_expenses').delete().eq('id', id);
      } catch (e) {}
    }

    saveStateLocally({ ingredientExpenses: updated });
    showToast('Catatan pengeluaran bahan berhasil dihapus.', 'info');
  };

  // Ingredient Mutators
  const handleSaveIngredientDef = async (data: any) => {
    if (currentUser?.role !== 'SUPERADMIN') {
      showToast('Hanya Superadmin yang dapat menambah/mengubah master bahan baku!', 'warning');
      return;
    }
    let updatedIngredients: Ingredient[];
    let nextIStocks = ingredientStocks;
    let nextExpenses = ingredientExpenses;
    if (data.id) {
      updatedIngredients = ingredients.map(i => i.id === data.id ? { ...i, ...data } : i);
    } else {
      const newIng: Ingredient = {
        id: `ING_${Date.now()}`,
        name: data.name,
        category: data.category,
        unit: data.unit,
        min_stock: data.minStock || data.min_stock || 0,
        minStock: data.minStock || data.min_stock || 0
      };
      updatedIngredients = [newIng, ...ingredients];

      const newIStocks = { ...ingredientStocks };
      let totalInitQty = 0;
      outlets.forEach((o, idx) => {
        if (!newIStocks[o.id]) newIStocks[o.id] = {};
        const keyByCode = `initO${o.code.replace('O-', '')}`;
        const qty = Number(data[keyByCode] ?? data[`initO${idx + 1}`]) || 0;
        newIStocks[o.id][newIng.id] = qty;
        totalInitQty += qty;
      });
      nextIStocks = newIStocks;
      setIngredientStocks(newIStocks);

      const purchasePrice = Number(data.purchasePrice) || 0;
      const receiptImage = data.receiptImage || '';
      if (purchasePrice > 0 || receiptImage) {
        const targetOutlet =
          data.purchaseOutletId ||
          (activeOutletId !== 'ALL' ? activeOutletId : outlets[0]?.id || 'OUTLET_1');
        nextExpenses = await recordIngredientExpense({
          outletId: targetOutlet,
          ingredientId: newIng.id,
          ingredientName: newIng.name,
          qtyNote: `Stok Awal Total ${totalInitQty} ${newIng.unit}`,
          amount: purchasePrice,
          receiptImage,
          note: data.purchaseNote || 'Pembelian Bahan Baku Baru'
        });
      }
    }
    setIngredients(updatedIngredients);

    const client = getSupabaseClient();
    if (client) {
      try {
        if (data.id) {
          await client.from('ingredients').update({
            name: data.name,
            category: data.category,
            unit: data.unit,
            min_stock: data.minStock
          }).eq('id', data.id);
        } else {
          const newIng = updatedIngredients[0];
          await client.from('ingredients').insert({
            id: newIng.id,
            name: newIng.name,
            category: newIng.category,
            unit: newIng.unit,
            min_stock: newIng.minStock
          });
          for (let idx = 0; idx < outlets.length; idx++) {
            const o = outlets[idx];
            const keyByCode = `initO${o.code.replace('O-', '')}`;
            const initialQty = Number(data[keyByCode] ?? data[`initO${idx + 1}`]) || 0;
            await client.from('ingredient_stocks').upsert({
              outlet_id: o.id,
              ingredient_id: newIng.id,
              stock: initialQty
            });
          }
        }
      } catch (e) {}
    }

    saveStateLocally({
      ingredients: updatedIngredients,
      ingredientStocks: nextIStocks,
      ingredientExpenses: nextExpenses
    });
    showToast(`Bahan baku "${data.name}" berhasil disimpan!`, 'success');
  };

  const handleBelanjaBahanBaku = async (data: {
    name: string;
    category: string;
    unit: string;
    minStock: number;
    outletQtyMap: Record<string, number>;
    purchasePrice: number;
    purchaseOutletId: string;
    receiptImage?: string;
    note?: string;
  }) => {
    const cleanName = data.name.trim();
    if (!cleanName) {
      showToast('Nama bahan baku wajib diisi!', 'warning');
      return;
    }

    const isSuperadmin = currentUser?.role === 'SUPERADMIN';
    const allowedOutletId = !isSuperadmin && currentUser?.outlet_id
      ? currentUser.outlet_id
      : data.purchaseOutletId || (activeOutletId !== 'ALL' ? activeOutletId : outlets[0]?.id || 'OUTLET_1');

    const existing = ingredients.find(i => i.name.trim().toLowerCase() === cleanName.toLowerCase());
    let targetIng: Ingredient;
    let updatedIngredients = ingredients;
    const nextIStocks = { ...ingredientStocks };
    const newLogs: IngredientLog[] = [];
    let totalQtyAdded = 0;

    if (existing) {
      targetIng = existing;
    } else {
      targetIng = {
        id: `ING_${Date.now()}`,
        name: cleanName,
        category: data.category || 'Kopi',
        unit: data.unit || 'gram',
        min_stock: Number(data.minStock) || 0,
        minStock: Number(data.minStock) || 0
      };
      updatedIngredients = [targetIng, ...ingredients];
      setIngredients(updatedIngredients);
    }

    const nowIso = new Date().toISOString();
    const targetOutlets = isSuperadmin ? outlets : outlets.filter(o => o.id === allowedOutletId);

    for (const o of targetOutlets) {
      const addQty = Number(data.outletQtyMap?.[o.id]) || 0;
      if (!nextIStocks[o.id]) nextIStocks[o.id] = {};
      const currentVal = nextIStocks[o.id][targetIng.id] || 0;
      const nextVal = existing ? currentVal + addQty : addQty;
      nextIStocks[o.id][targetIng.id] = nextVal;
      totalQtyAdded += addQty;

      if (addQty > 0) {
        newLogs.push({
          id: `MUT-${Date.now()}-${o.id}`,
          outletId: o.id,
          ingredientId: targetIng.id,
          ingredientName: targetIng.name,
          type: 'Belanja Bahan (+)',
          delta: `+${addQty} ${targetIng.unit}`,
          timestamp: nowIso,
          note: data.note?.trim() || 'Belanja Bahan Baku'
        });
      }
    }

    if (!existing && !isSuperadmin) {
      for (const o of outlets) {
        if (!nextIStocks[o.id]) nextIStocks[o.id] = {};
        if (nextIStocks[o.id][targetIng.id] === undefined) {
          nextIStocks[o.id][targetIng.id] = 0;
        }
      }
    }

    setIngredientStocks(nextIStocks);
    const updatedLogs = [...newLogs, ...ingredientLogs];
    setIngredientLogs(updatedLogs);

    const purchasePrice = Number(data.purchasePrice) || 0;
    const nextExpenses = await recordIngredientExpense({
      outletId: allowedOutletId,
      ingredientId: targetIng.id,
      ingredientName: targetIng.name,
      qtyNote: `${totalQtyAdded} ${targetIng.unit}`,
      amount: purchasePrice,
      receiptImage: data.receiptImage || '',
      note: data.note?.trim() || 'Belanja Bahan Baku'
    });

    const client = getSupabaseClient();
    if (client) {
      try {
        if (!existing) {
          await client.from('ingredients').insert({
            id: targetIng.id,
            name: targetIng.name,
            category: targetIng.category,
            unit: targetIng.unit,
            min_stock: targetIng.minStock
          });
        }
        for (const o of outlets) {
          await client.from('ingredient_stocks').upsert({
            outlet_id: o.id,
            ingredient_id: targetIng.id,
            stock: nextIStocks[o.id]?.[targetIng.id] ?? 0
          });
        }
        for (const log of newLogs) {
          await client.from('ingredient_mutation_logs').insert({
            id: log.id,
            outlet_id: log.outletId,
            ingredient_id: log.ingredientId,
            ingredient_name: log.ingredientName,
            type: log.type,
            delta: log.delta,
            note: log.note,
            created_at: log.timestamp
          });
        }
      } catch (e) {}
    }

    saveStateLocally({
      ingredients: updatedIngredients,
      ingredientStocks: nextIStocks,
      ingredientLogs: updatedLogs,
      ingredientExpenses: nextExpenses
    });
    showToast(`Belanja "${cleanName}" berhasil disimpan & tercatat di Keuangan!`, 'success');
  };

  const handleDeleteIngredientDef = async (id: string) => {
    if (currentUser?.role !== 'SUPERADMIN') {
      showToast('Hanya Superadmin yang dapat menghapus bahan baku!', 'warning');
      return;
    }
    const updated = ingredients.filter(i => i.id !== id);
    setIngredients(updated);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredients').delete().eq('id', id);
        await client.from('ingredient_stocks').delete().eq('ingredient_id', id);
      } catch (e) {}
    }

    saveStateLocally({ ingredients: updated });
    showToast('Bahan baku berhasil dihapus!', 'info');
  };

  // Stock Adjustments
  const persistProductStock = async (outletId: string, productId: string, updated: number) => {
    const newStocks = { ...stocks };
    if (!newStocks[outletId]) newStocks[outletId] = {};
    newStocks[outletId][productId] = updated;
    setStocks(newStocks);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('product_stocks').upsert({
          outlet_id: outletId,
          product_id: productId,
          stock: updated
        });
      } catch (e) {}
    }

    saveStateLocally({ stocks: newStocks });
    showToast(`Stok produk berhasil diperbarui jadi ${updated}!`, 'success');
  };

  const handleAdjustProductStock = async (outletId: string, productId: string, delta: number) => {
    const current = stocks[outletId]?.[productId] || 0;
    const updated = Math.max(0, current + delta);
    await persistProductStock(outletId, productId, updated);
  };

  const handleSetProductStock = async (outletId: string, productId: string, newStock: number) => {
    const updated = Math.max(0, Number(newStock) || 0);
    await persistProductStock(outletId, productId, updated);
  };

  const persistIngredientStock = async (
    outletId: string,
    ingredientId: string,
    updated: number,
    delta: number,
    type: string,
    note?: string,
    purchasePrice?: number,
    receiptImage?: string
  ) => {
    const newIStocks = { ...ingredientStocks };
    if (!newIStocks[outletId]) newIStocks[outletId] = {};
    newIStocks[outletId][ingredientId] = updated;
    setIngredientStocks(newIStocks);

    const ing = ingredients.find(i => i.id === ingredientId);
    const newLog: IngredientLog = {
      id: `MUT-${Date.now()}`,
      outletId,
      ingredientId,
      ingredientName: ing?.name || 'Bahan',
      type,
      delta: `${delta > 0 ? '+' : ''}${delta} ${ing?.unit || ''}`,
      timestamp: new Date().toISOString(),
      note: note || '-'
    };
    const updatedLogs = [newLog, ...ingredientLogs];
    setIngredientLogs(updatedLogs);

    let nextExpenses = ingredientExpenses;
    const priceNum = Number(purchasePrice) || 0;
    if (delta > 0 && (priceNum > 0 || receiptImage)) {
      nextExpenses = await recordIngredientExpense({
        outletId,
        ingredientId,
        ingredientName: ing?.name || 'Bahan Baku',
        qtyNote: `+${delta} ${ing?.unit || ''}`,
        amount: priceNum,
        receiptImage: receiptImage || '',
        note: note || 'Pembelian Restock Bahan Baku'
      });
    }

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_stocks').upsert({
          outlet_id: outletId,
          ingredient_id: ingredientId,
          stock: updated
        });
        await client.from('ingredient_mutation_logs').insert({
          id: newLog.id,
          outlet_id: outletId,
          ingredient_id: ingredientId,
          ingredient_name: newLog.ingredientName,
          type: newLog.type,
          delta: newLog.delta,
          note: newLog.note,
          created_at: newLog.timestamp
        });
      } catch (e) {}
    }

    saveStateLocally({
      ingredientStocks: newIStocks,
      ingredientLogs: updatedLogs,
      ingredientExpenses: nextExpenses
    });
    showToast(`Stok bahan "${ing?.name}" berhasil disesuaikan!`, 'success');
  };

  const handleAdjustIngredientStock = async (
    outletId: string,
    ingredientId: string,
    delta: number,
    type: string,
    note?: string,
    purchasePrice?: number,
    receiptImage?: string
  ) => {
    if (currentUser?.role !== 'SUPERADMIN') {
      if (delta <= 0) {
        showToast('Kasir hanya diperbolehkan menambah stok, tidak dapat mengurangi stok!', 'warning');
        return;
      }
      if (currentUser?.outlet_id && outletId !== currentUser.outlet_id) {
        showToast('Kasir hanya dapat menambah stok di outlet tugasnya sendiri!', 'warning');
        return;
      }
    }
    const current = ingredientStocks[outletId]?.[ingredientId] || 0;
    const updated = Math.max(0, current + delta);
    await persistIngredientStock(outletId, ingredientId, updated, delta, type, note, purchasePrice, receiptImage);
  };

  const handleSetIngredientStock = async (outletId: string, ingredientId: string, newStock: number, note?: string) => {
    if (currentUser?.role !== 'SUPERADMIN') {
      showToast('Hanya Superadmin yang dapat melakukan koreksi/ubah angka stok!', 'warning');
      return;
    }
    const current = ingredientStocks[outletId]?.[ingredientId] || 0;
    const updated = Math.max(0, Number(newStock) || 0);
    const delta = updated - current;
    await persistIngredientStock(outletId, ingredientId, updated, delta, 'Koreksi Stok (=)', note || `Set stok menjadi ${updated}`);
  };

  // User Mutators
  const handleSaveUser = async (data: any) => {
    let updatedUsers: UserType[];
    if (data.id) {
      updatedUsers = users.map(u => {
        if (u.id === data.id) {
          return {
            ...u,
            name: data.name,
            username: data.username,
            role: data.role,
            outlet_id: data.role === 'SUPERADMIN' ? null : data.outlet_id,
            active: data.active,
            ...(data.password ? { password: data.password } : {})
          };
        }
        return u;
      });
    } else {
      const newUser: UserType = {
        id: `USR_${Date.now()}`,
        name: data.name,
        username: data.username,
        password: data.password || '123456',
        role: data.role,
        outlet_id: data.role === 'SUPERADMIN' ? null : data.outlet_id,
        active: data.active
      };
      updatedUsers = [...users, newUser];
    }
    setUsers(updatedUsers);

    const client = getSupabaseClient();
    if (client) {
      try {
        if (data.id) {
          const updatePayload: any = {
            name: data.name,
            username: data.username,
            role: data.role,
            outlet_id: data.role === 'SUPERADMIN' ? null : data.outlet_id,
            active: data.active
          };
          if (data.password) updatePayload.password = data.password;
          await client.from('app_users').update(updatePayload).eq('id', data.id);
        } else {
          await client.from('app_users').insert(updatedUsers[updatedUsers.length - 1]);
        }
      } catch (e) {}
    }

    saveStateLocally({ users: updatedUsers });
    showToast(`User "${data.name}" berhasil disimpan!`, 'success');
  };

  const handleToggleUserStatus = async (userToToggle: UserType) => {
    if (currentUser?.id === userToToggle.id) {
      showToast('Tidak dapat menonaktifkan akun sendiri!', 'warning');
      return;
    }
    const updatedActive = !userToToggle.active;
    const updatedUsers = users.map(u => u.id === userToToggle.id ? { ...u, active: updatedActive } : u);
    setUsers(updatedUsers);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('app_users').update({ active: updatedActive }).eq('id', userToToggle.id);
      } catch (e) {}
    }

    saveStateLocally({ users: updatedUsers });
    showToast(`Status user diubah menjadi ${updatedActive ? 'Aktif' : 'Nonaktif'}`, 'info');
  };

  const handleDeleteUser = async (id: string) => {
    if (currentUser?.id === id) {
      showToast('Tidak dapat menghapus akun sendiri!', 'warning');
      return;
    }
    const updated = users.filter(u => u.id !== id);
    setUsers(updated);

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('app_users').delete().eq('id', id);
      } catch (e) {}
    }

    saveStateLocally({ users: updated });
    showToast('User berhasil dihapus!', 'info');
  };

  const handleSaveOutlet = async (data: { id?: string; code: string; name: string; address: string }) => {
    const cleanName = data.name.trim();
    const cleanAddress = data.address.trim();
    const cleanCode = data.code.trim() || `O-${outlets.length + 1}`;
    const existingOutlet = data.id ? outlets.find(o => o.id === data.id) : undefined;
    const isEdit = Boolean(existingOutlet);
    const outletId = isEdit ? (data.id as string) : `OUTLET_${Date.now()}`;

    const outletRecord: Outlet = {
      id: outletId,
      code: cleanCode,
      name: cleanName,
      address: cleanAddress,
      tables: existingOutlet?.tables && existingOutlet.tables.length > 0
        ? existingOutlet.tables
        : DEFAULT_OUTLET_TABLES
    };

    const updatedOutlets = isEdit
      ? outlets.map(o => o.id === outletId ? outletRecord : o)
      : [...outlets, outletRecord];

    setOutlets(updatedOutlets);

    let nextStocks = stocks;
    let nextIngStocks = ingredientStocks;
    if (!isEdit) {
      nextStocks = { ...stocks, [outletId]: {} };
      nextIngStocks = { ...ingredientStocks, [outletId]: {} };
      setStocks(nextStocks);
      setIngredientStocks(nextIngStocks);
    }

    saveStateLocally({
      outlets: updatedOutlets,
      stocks: nextStocks,
      ingredientStocks: nextIngStocks
    });

    const client = getSupabaseClient();
    if (client) {
      try {
        let { error } = await client.from('outlets').upsert(
          {
            id: outletRecord.id,
            code: outletRecord.code,
            name: outletRecord.name,
            address: outletRecord.address,
            tables: outletRecord.tables
          },
          { onConflict: 'id' }
        );
        if (error && /column|schema cache/i.test(error.message || '')) {
          const retry = await client.from('outlets').upsert(
            {
              id: outletRecord.id,
              code: outletRecord.code,
              name: outletRecord.name,
              address: outletRecord.address
            },
            { onConflict: 'id' }
          );
          error = retry.error;
        }
        if (error) {
          showToast(`Outlet disimpan lokal, gagal sync Supabase: ${error.message}`, 'warning');
          return;
        }
      } catch (e: any) {
        showToast(`Outlet disimpan lokal, gagal sync Supabase: ${e?.message || 'Error'}`, 'warning');
        return;
      }
    }

    showToast(`Outlet "${cleanName}" berhasil disimpan!`, 'success');
  };

  const handleSaveOutletTables = async (outletId: string, tables: string[]) => {
    const cleanTables = Array.from(
      new Set(tables.map(t => t.trim()).filter(Boolean))
    );
    const updatedOutlets = outlets.map(o =>
      o.id === outletId ? { ...o, tables: cleanTables } : o
    );
    setOutlets(updatedOutlets);
    saveStateLocally({ outlets: updatedOutlets });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client
          .from('outlets')
          .update({ tables: cleanTables })
          .eq('id', outletId);
      } catch (e) {}
    }
  };

  const handleAddIngredientCategory = async (cat: string) => {
    const clean = cat.trim();
    if (!clean) {
      showToast('Nama kategori tidak boleh kosong!', 'warning');
      return;
    }
    if (ingredientCategories.some(c => c.toLowerCase() === clean.toLowerCase())) {
      showToast(`Kategori "${clean}" sudah ada!`, 'warning');
      return;
    }
    const next = [...ingredientCategories, clean];
    setIngredientCategories(next);
    saveStateLocally({ ingredientCategories: next });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_categories').upsert({ name: clean }, { onConflict: 'name' });
      } catch (e) {}
    }

    showToast(`Kategori "${clean}" berhasil ditambahkan!`, 'success');
  };

  const handleDeleteIngredientCategory = async (cat: string) => {
    const next = ingredientCategories.filter(c => c !== cat);
    setIngredientCategories(next);
    saveStateLocally({ ingredientCategories: next });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_categories').delete().eq('name', cat);
      } catch (e) {}
    }

    showToast(`Kategori "${cat}" dihapus.`, 'info');
  };

  const handleAddIngredientUnit = async (unit: string) => {
    const clean = unit.trim();
    if (!clean) {
      showToast('Nama satuan unit tidak boleh kosong!', 'warning');
      return;
    }
    if (ingredientUnits.some(u => u.toLowerCase() === clean.toLowerCase())) {
      showToast(`Satuan unit "${clean}" sudah ada!`, 'warning');
      return;
    }
    const next = [...ingredientUnits, clean];
    setIngredientUnits(next);
    saveStateLocally({ ingredientUnits: next });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_units').upsert({ name: clean }, { onConflict: 'name' });
      } catch (e) {}
    }

    showToast(`Satuan unit "${clean}" berhasil ditambahkan!`, 'success');
  };

  const handleEditIngredientUnit = async (oldUnit: string, newUnit: string) => {
    const cleanNew = newUnit.trim();
    if (!cleanNew) {
      showToast('Nama satuan unit tidak boleh kosong!', 'warning');
      return;
    }
    if (oldUnit === cleanNew) return;
    if (ingredientUnits.some(u => u !== oldUnit && u.toLowerCase() === cleanNew.toLowerCase())) {
      showToast(`Satuan unit "${cleanNew}" sudah ada!`, 'warning');
      return;
    }

    const nextUnits = ingredientUnits.map(u => (u === oldUnit ? cleanNew : u));
    const nextIngredients = ingredients.map(ing =>
      ing.unit === oldUnit ? { ...ing, unit: cleanNew } : ing
    );
    setIngredientUnits(nextUnits);
    setIngredients(nextIngredients);
    saveStateLocally({ ingredientUnits: nextUnits, ingredients: nextIngredients });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_units').delete().eq('name', oldUnit);
        await client.from('ingredient_units').upsert({ name: cleanNew }, { onConflict: 'name' });
        await client.from('ingredients').update({ unit: cleanNew }).eq('unit', oldUnit);
      } catch (e) {}
    }

    showToast(`Satuan unit "${oldUnit}" diubah menjadi "${cleanNew}"!`, 'success');
  };

  const handleDeleteIngredientUnit = async (unit: string) => {
    const next = ingredientUnits.filter(u => u !== unit);
    setIngredientUnits(next);
    saveStateLocally({ ingredientUnits: next });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('ingredient_units').delete().eq('name', unit);
      } catch (e) {}
    }

    showToast(`Satuan unit "${unit}" dihapus.`, 'info');
  };

  // Customer Loyalty CRUD
  const handleSaveCustomer = async (data: {
    id?: string;
    name: string;
    phone?: string;
    purchaseCount?: number;
  }) => {
    const cleanName = data.name.trim();
    if (!cleanName) return;

    const duplicate = customers.find(
      c => c.name.trim().toLowerCase() === cleanName.toLowerCase() && c.id !== data.id
    );
    if (duplicate) {
      showToast(`Pelanggan "${cleanName}" sudah terdaftar!`, 'warning');
      return;
    }

    const nowIso = new Date().toISOString();
    let saved: Customer;
    let nextList: Customer[];

    if (data.id) {
      const existing = customers.find(c => c.id === data.id);
      saved = {
        id: data.id,
        name: cleanName,
        phone: (data.phone ?? existing?.phone ?? '').trim(),
        purchaseCount: Math.max(0, Number(data.purchaseCount ?? existing?.purchaseCount ?? 0)),
        totalTransactions: existing?.totalTransactions ?? Math.max(0, Number(data.purchaseCount ?? 0)),
        rewardsRedeemed: existing?.rewardsRedeemed ?? 0,
        lastPurchaseAt: existing?.lastPurchaseAt,
        createdAt: existing?.createdAt || nowIso
      };
      nextList = customers.map(c => (c.id === data.id ? saved : c));
    } else {
      const initCount = Math.max(0, Number(data.purchaseCount) || 0);
      saved = {
        id: `CUST-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
        name: cleanName,
        phone: (data.phone || '').trim(),
        purchaseCount: initCount,
        totalTransactions: initCount,
        rewardsRedeemed: 0,
        lastPurchaseAt: initCount > 0 ? nowIso : undefined,
        createdAt: nowIso
      };
      nextList = [saved, ...customers];
    }

    setCustomers(nextList);
    saveStateLocally({ customers: nextList });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('customers').upsert(
          {
            id: saved.id,
            name: saved.name,
            phone: saved.phone || null,
            purchase_count: saved.purchaseCount,
            total_transactions: saved.totalTransactions,
            rewards_redeemed: saved.rewardsRedeemed,
            last_purchase_at: saved.lastPurchaseAt || null,
            created_at: saved.createdAt || nowIso
          },
          { onConflict: 'id' }
        );
      } catch (e) {}
    }

    showToast(
      data.id ? `Data pelanggan "${cleanName}" diperbarui!` : `Pelanggan "${cleanName}" ditambahkan!`,
      'success'
    );
  };

  const handleDeleteCustomer = async (id: string) => {
    const nextList = customers.filter(c => c.id !== id);
    setCustomers(nextList);
    saveStateLocally({ customers: nextList });

    const client = getSupabaseClient();
    if (client) {
      try {
        await client.from('customers').delete().eq('id', id);
      } catch (e) {}
    }
    showToast('Pelanggan dihapus dari daftar.', 'info');
  };

  const handleSyncCustomersFromHistory = async () => {
    const grouped = new Map<
      string,
      { name: string; count: number; rewards: number; total: number; lastAt?: string }
    >();

    const sortedTxs = [...transactions].sort((a, b) =>
      String(a.timestamp || a.created_at || '').localeCompare(String(b.timestamp || b.created_at || ''))
    );

    for (const tx of sortedTxs) {
      const rawName = (tx.customerName || (tx as any).customer_name || '').trim();
      if (!rawName) continue;
      const key = rawName.toLowerCase();
      const prev = grouped.get(key) || {
        name: rawName,
        count: 0,
        rewards: 0,
        total: 0,
        lastAt: undefined
      };
      const hasReward = Boolean(tx.items?.some((it: any) => it.isReward));
      let nextCount = prev.count;
      let nextRewards = prev.rewards;
      if (hasReward && prev.count >= 9) {
        nextCount = Math.max(0, prev.count - 9);
        nextRewards += 1;
      } else {
        nextCount += 1;
      }
      grouped.set(key, {
        name: prev.name,
        count: nextCount,
        rewards: nextRewards,
        total: prev.total + 1,
        lastAt: tx.timestamp || tx.created_at || prev.lastAt
      });
    }

    if (grouped.size === 0) {
      showToast('Belum ada riwayat transaksi yang mencantumkan nama pelanggan.', 'info');
      return;
    }

    const nowIso = new Date().toISOString();
    const merged: Customer[] = [...customers];
    for (const [key, info] of grouped.entries()) {
      const existingIdx = merged.findIndex(c => c.name.trim().toLowerCase() === key);
      if (existingIdx >= 0) {
        const cur = merged[existingIdx];
        if (info.total > (cur.totalTransactions || 0)) {
          merged[existingIdx] = {
            ...cur,
            purchaseCount: info.count,
            totalTransactions: info.total,
            rewardsRedeemed: info.rewards,
            lastPurchaseAt: info.lastAt || cur.lastPurchaseAt
          };
        }
      } else {
        merged.push({
          id: `CUST-HIST-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          name: info.name,
          phone: '',
          purchaseCount: info.count,
          totalTransactions: info.total,
          rewardsRedeemed: info.rewards,
          lastPurchaseAt: info.lastAt || nowIso,
          createdAt: info.lastAt || nowIso
        });
      }
    }

    setCustomers(merged);
    saveStateLocally({ customers: merged });

    const client = getSupabaseClient();
    if (client && merged.length > 0) {
      try {
        await client.from('customers').upsert(
          merged.map(c => ({
            id: c.id,
            name: c.name,
            phone: c.phone || null,
            purchase_count: c.purchaseCount,
            total_transactions: c.totalTransactions,
            rewards_redeemed: c.rewardsRedeemed,
            last_purchase_at: c.lastPurchaseAt || null,
            created_at: c.createdAt || nowIso
          })),
          { onConflict: 'id' }
        );
      } catch (e) {}
    }

    showToast(`Berhasil menyinkronkan ${grouped.size} pelanggan dari riwayat transaksi!`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCart([]);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
    showToast('Berhasil keluar (Logout).', 'info');
  };

  return (
    <KodpenContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        activeOutletId,
        setActiveOutletId,
        outlets,
        users,
        products,
        ingredients,
        stocks,
        ingredientStocks,
        ingredientLogs,
        ingredientExpenses,
        ingredientCategories,
        handleAddIngredientCategory,
        handleDeleteIngredientCategory,
        ingredientUnits,
        handleAddIngredientUnit,
        handleEditIngredientUnit,
        handleDeleteIngredientUnit,
        transactions,
        customers,
        activeLoyaltyCustomer,
        handleSaveCustomer,
        handleDeleteCustomer,
        handleSyncCustomersFromHistory,
        claimFreeAmericanoToCart,
        draftOrders,
        activeDraftId,
        customerName,
        setCustomerName,
        tableNumber,
        setTableNumber,
        handleSaveDraftOrder,
        refreshDraftOrdersLightweight,
        submitCustomerDraftOrder,
        handleLoadDraftOrder,
        handleDeleteDraftOrder,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartSubtotal,
        cartTax,
        cartTotal,
        handleProcessCheckout,
        handleSaveProduct,
        handleDeleteProduct,
        handleSaveIngredientDef,
        handleBelanjaBahanBaku,
        handleDeleteIngredientDef,
        handleAdjustProductStock,
        handleSetProductStock,
        handleAdjustIngredientStock,
        handleSetIngredientStock,
        handleDeleteIngredientExpense,
        fetchExpenseReceiptImage,
        handleSaveUser,
        handleToggleUserStatus,
        handleDeleteUser,
        handleSaveOutlet,
        handleSaveOutletTables,
        handleLogout,
        authLoading,
        syncFromSupabase,
        syncLocalTransactionsToSupabase,
        isSyncing,
        isSupabaseConnected,
        toast,
        showToast,
        activeReceiptTx,
        setActiveReceiptTx,
        isSupabaseModalOpen,
        setIsSupabaseModalOpen
      }}
    >
      {children}
    </KodpenContext.Provider>
  );
}

export function useKodpen() {
  const context = useContext(KodpenContext);
  if (!context) {
    throw new Error('useKodpen must be used within a KodpenProvider');
  }
  return context;
}
