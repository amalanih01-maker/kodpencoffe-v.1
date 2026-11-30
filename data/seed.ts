import { Outlet, User, Product, Ingredient, IngredientLog } from '@/lib/types';

export const SeedOutlets: Outlet[] = [
  { id: 'OUTLET_1', code: 'O-1', name: 'Outlet 1 - Pusat', address: 'Jl. Jend. Sudirman No. 10, Pusat Kota' },
  { id: 'OUTLET_2', code: 'O-2', name: 'Outlet 2 - Cabang Timur', address: 'Jl. Raya Ahmad Yani No. 45, Timur' },
  { id: 'OUTLET_3', code: 'O-3', name: 'Outlet 3 - Cabang Barat', address: 'Jl. Gatot Subroto No. 88, Barat' },
];

export const SeedUsers: User[] = [
  { id: 'USR_1', name: 'Budi Santoso (Owner)', username: 'superadmin', password: 'admin123', role: 'SUPERADMIN', outlet_id: null, active: true },
  { id: 'USR_2', name: 'Siti Aminah', username: 'kasir1', password: 'kasir123', role: 'KASIR', outlet_id: 'OUTLET_1', active: true },
  { id: 'USR_3', name: 'Andi Pratama', username: 'kasir2', password: 'kasir123', role: 'KASIR', outlet_id: 'OUTLET_2', active: true },
  { id: 'USR_4', name: 'Dewi Lestari', username: 'kasir3', password: 'kasir123', role: 'KASIR', outlet_id: 'OUTLET_3', active: true },
];

export const SeedIngredients: Ingredient[] = [
  { id: 'ING_1', name: 'Espresso Beans (House Blend)', category: 'Kopi', unit: 'gram', min_stock: 1000 },
  { id: 'ING_2', name: 'Kental Manis (KSM)', category: 'Susu & Dairy', unit: 'kaleng', min_stock: 6 },
  { id: 'ING_3', name: 'Non-Dairy Creamer', category: 'Susu & Dairy', unit: 'gram', min_stock: 800 },
  { id: 'ING_4', name: 'Susu UHT Full Cream', category: 'Susu & Dairy', unit: 'ml', min_stock: 3000 },
  { id: 'ING_5', name: 'Gula Aren Cair Premium', category: 'Pemanis & Sirup', unit: 'ml', min_stock: 1000 },
  { id: 'ING_6', name: 'Sirup Vanilla', category: 'Pemanis & Sirup', unit: 'ml', min_stock: 500 },
  { id: 'ING_8', name: 'Cup Plastik 16oz + Lid', category: 'Kemasan', unit: 'pcs', min_stock: 100 },
];

export const SeedProducts: Product[] = [
  {
    id: 'PRD_1',
    name: 'Kopi Susu Gula Aren',
    category: 'Kopi',
    price: 22000,
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=500&q=80',
    active: true,
    recipe: [
      { ingredientId: 'ING_1', qty: 18 },
      { ingredientId: 'ING_4', qty: 120 },
      { ingredientId: 'ING_5', qty: 25 },
      { ingredientId: 'ING_8', qty: 1 }
    ]
  },
  {
    id: 'PRD_2',
    name: 'Iced Americano',
    category: 'Kopi',
    price: 18000,
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=500&q=80',
    active: true,
    recipe: [
      { ingredientId: 'ING_1', qty: 18 },
      { ingredientId: 'ING_8', qty: 1 }
    ]
  },
  {
    id: 'PRD_3',
    name: 'Caramel Macchiato',
    category: 'Kopi',
    price: 28000,
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=500&q=80',
    active: true,
    recipe: [
      { ingredientId: 'ING_1', qty: 18 },
      { ingredientId: 'ING_4', qty: 130 },
      { ingredientId: 'ING_6', qty: 20 },
      { ingredientId: 'ING_8', qty: 1 }
    ]
  },
  {
    id: 'PRD_4',
    name: 'Matcha Latte Premium',
    category: 'Non-Kopi',
    price: 26000,
    image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=500&q=80',
    active: true,
    recipe: [
      { ingredientId: 'ING_4', qty: 150 },
      { ingredientId: 'ING_8', qty: 1 }
    ]
  },
  {
    id: 'PRD_5',
    name: 'Lychee Iced Tea',
    category: 'Non-Kopi',
    price: 19000,
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80',
    active: true,
    recipe: [
      { ingredientId: 'ING_8', qty: 1 }
    ]
  },
  {
    id: 'PRD_6',
    name: 'Butter Croissant',
    category: 'Snack',
    price: 20000,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80',
    active: true,
    recipe: []
  }
];

export const SeedStocks: Record<string, Record<string, number>> = {
  OUTLET_1: { PRD_1: 25, PRD_2: 20, PRD_3: 15, PRD_4: 18, PRD_5: 22, PRD_6: 14 },
  OUTLET_2: { PRD_1: 18, PRD_2: 12, PRD_3: 8,  PRD_4: 10, PRD_5: 15, PRD_6: 0 },
  OUTLET_3: { PRD_1: 14, PRD_2: 16, PRD_3: 6,  PRD_4: 9,  PRD_5: 11, PRD_6: 8 }
};

export const SeedIngredientStocks: Record<string, Record<string, number>> = {
  OUTLET_1: { ING_1: 5000, ING_2: 24, ING_3: 3000, ING_4: 12000, ING_5: 4500, ING_6: 1500, ING_8: 350 },
  OUTLET_2: { ING_1: 3500, ING_2: 12, ING_3: 1500, ING_4: 8000,  ING_5: 2500, ING_6: 750,  ING_8: 200 },
  OUTLET_3: { ING_1: 800,  ING_2: 4,  ING_3: 600,  ING_4: 2500,  ING_5: 1800, ING_6: 400,  ING_8: 80 }
};

export const SeedIngredientLogs: IngredientLog[] = [
  { id: 'ILOG-1', timestamp: new Date().toISOString(), outletId: 'OUTLET_1', ingredientName: 'Espresso Beans (House Blend)', type: 'Restock (+)', delta: '+5000 gram', note: 'Pengiriman roastery' },
  { id: 'ILOG-2', timestamp: new Date().toISOString(), outletId: 'OUTLET_2', ingredientName: 'Kental Manis (KSM)', type: 'Restock (+)', delta: '+12 kaleng', note: 'Stok awal cabang timur' }
];
