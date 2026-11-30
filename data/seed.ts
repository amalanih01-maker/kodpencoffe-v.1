import { Outlet, User, Product, Ingredient, IngredientLog } from '@/lib/types';

export const SeedOutlets: Outlet[] = [
  { id: 'OUTLET_1', code: 'O-1', name: 'Outlet 1 - Pusat', address: 'Jl. Jend. Sudirman No. 10, Pusat Kota' },
  { id: 'OUTLET_2', code: 'O-2', name: 'Outlet 2 - Cabang Timur', address: 'Jl. Raya Ahmad Yani No. 45, Timur' },
  { id: 'OUTLET_3', code: 'O-3', name: 'Outlet 3 - Cabang Barat', address: 'Jl. Gatot Subroto No. 88, Barat' },
];

export const SeedUsers: User[] = [
  { id: 'USR_1', name: 'Owner (Superadmin)', username: 'superadmin', password: 'admin123', role: 'SUPERADMIN', outlet_id: null, active: true },
];

export const SeedIngredients: Ingredient[] = [];

export const SeedProducts: Product[] = [];

export const SeedStocks: Record<string, Record<string, number>> = {
  OUTLET_1: {},
  OUTLET_2: {},
  OUTLET_3: {}
};

export const SeedIngredientStocks: Record<string, Record<string, number>> = {
  OUTLET_1: {},
  OUTLET_2: {},
  OUTLET_3: {}
};

export const SeedIngredientLogs: IngredientLog[] = [];
