import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';
import { SeedOutlets, SeedUsers, SeedProducts, SeedIngredients } from '@/data/seed';

export async function GET() {
  const client = getSupabaseClient();
  if (!client) {
    return NextResponse.json({
      status: 'offline',
      message: 'Running in offline / local state mode',
      outlets: SeedOutlets,
      users: SeedUsers,
      products: SeedProducts,
      ingredients: SeedIngredients,
    });
  }

  try {
    const [outlets, users, products, ingredients, categories, units, transactions, expenses] =
      await Promise.all([
        client.from('outlets').select('id, code, name, address'),
        client.from('app_users').select('id, name, username, role, outlet_id, active'),
        client.from('products').select('id, name, category, add_on_category, outlet_ids, price, active'),
        client.from('ingredients').select('id, name, category, unit, min_stock'),
        client.from('ingredient_categories').select('name'),
        client.from('ingredient_units').select('name'),
        client.from('transactions').select('id, outlet_id, cashier_name, customer_name, table_number, total, discount, method, created_at').order('created_at', { ascending: false }).limit(50),
        client.from('ingredient_expenses').select('id, outlet_id, ingredient_name, qty_note, amount, created_by, note, created_at').order('created_at', { ascending: false }).limit(50),
      ]);

    return NextResponse.json({
      status: 'online',
      outlets: outlets.data || [],
      users: users.data || [],
      products: products.data || [],
      ingredients: ingredients.data || [],
      ingredientCategories: (categories.data || []).map((c: any) => c.name),
      ingredientUnits: (units.data || []).map((u: any) => u.name),
      transactions: transactions.data || [],
      ingredientExpenses: expenses.data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}
