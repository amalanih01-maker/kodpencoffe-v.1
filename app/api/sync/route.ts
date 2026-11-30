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
      ingredients: SeedIngredients
    });
  }

  try {
    const [outlets, users, products, ingredients, transactions] = await Promise.all([
      client.from('outlets').select('*'),
      client.from('app_users').select('id, name, username, role, outlet_id, active'),
      client.from('products').select('*'),
      client.from('ingredients').select('*'),
      client.from('transactions').select('*').limit(50)
    ]);

    return NextResponse.json({
      status: 'online',
      outlets: outlets.data || [],
      users: users.data || [],
      products: products.data || [],
      ingredients: ingredients.data || [],
      transactions: transactions.data || []
    });
  } catch (err: any) {
    return NextResponse.json({ status: 'error', message: err.message }, { status: 500 });
  }
}
