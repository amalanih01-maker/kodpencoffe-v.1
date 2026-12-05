export type Role = 'SUPERADMIN' | 'KASIR';

export interface Outlet {
  id: string;
  code: string;
  name: string;
  address: string;
  tables?: string[];
}

export interface User {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: Role;
  outlet_id: string | null;
  active: boolean;
}

export interface RecipeItem {
  ingredientId: string;
  qty: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  addOnCategory?: 'Kopi' | 'Non-Kopi' | 'Makanan & Snack' | '';
  outletIds?: string[];
  price: number;
  image: string;
  recipe: RecipeItem[];
  active: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  unit: string;
  min_stock: number;
  minStock?: number;
}

export interface CartItem {
  productId: string;
  name: string;
  category?: string;
  addOnCategory?: string;
  price: number;
  qty: number;
  isReward?: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  purchaseCount: number;
  totalTransactions: number;
  rewardsRedeemed: number;
  lastPurchaseAt?: string;
  createdAt?: string;
}

export interface Transaction {
  id: string;
  outletId: string;
  outlet_id?: string;
  cashierId: string;
  cashier_id?: string;
  cashierName: string;
  cashier_name?: string;
  customerName?: string;
  tableNumber?: string;
  subtotal: number;
  discount?: number;
  tax: number;
  total: number;
  method: string;
  paid: number;
  change: number;
  items: CartItem[];
  timestamp?: string;
  created_at?: string;
}

export interface DraftOrder {
  id: string;
  outletId: string;
  customerName: string;
  tableNumber: string;
  items: CartItem[];
  total: number;
  createdAt: string;
}

export interface IngredientLog {
  id: string;
  timestamp: string;
  created_at?: string;
  outletId: string;
  ingredientId?: string;
  ingredientName: string;
  type: string;
  delta: string;
  note: string;
}

export interface IngredientExpense {
  id: string;
  outletId: string;
  ingredientId?: string;
  ingredientName: string;
  qtyNote: string;
  amount: number;
  receiptImage?: string;
  hasReceipt?: boolean;
  createdBy: string;
  note?: string;
  timestamp: string;
}
