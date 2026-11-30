import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';
import { SeedUsers } from '@/data/seed';

export async function GET() {
  const client = getSupabaseClient();
  if (!client) {
    return NextResponse.json({ users: SeedUsers });
  }

  try {
    const { data, error } = await client.from('app_users').select('id, name, username, role, outlet_id, active');
    if (error) throw error;
    return NextResponse.json({ users: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
