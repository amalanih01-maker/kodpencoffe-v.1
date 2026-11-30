-- ====================================================================
-- KODPEN COFFEE - CLEAN DATABASE SCHEMA & FOOLPROOF ATOMIC RPC
-- (Default Data Kosong - Siap Diisi Sendiri)
-- ====================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 2. Master Outlet (3 Cabang Standar)
create table if not exists outlets (
    id text primary key,
    code text not null,
    name text not null,
    address text,
    created_at timestamp with time zone default now()
);

insert into outlets (id, code, name, address) values
('OUTLET_1', 'O-1', 'Outlet 1 - Pusat', 'Jl. Jend. Sudirman No. 10, Pusat Kota'),
('OUTLET_2', 'O-2', 'Outlet 2 - Cabang Timur', 'Jl. Raya Ahmad Yani No. 45, Timur'),
('OUTLET_3', 'O-3', 'Outlet 3 - Cabang Barat', 'Jl. Gatot Subroto No. 88, Barat')
on conflict (id) do update set name = excluded.name, address = excluded.address;

-- 3. App Users (Akun Awal: superadmin / admin123)
create table if not exists app_users (
    id text primary key default ('USR_' || gen_random_uuid()),
    name text not null,
    username text unique not null,
    password text not null,
    role text not null default 'KASIR',
    outlet_id text,
    active boolean default true,
    created_at timestamp with time zone default now()
);

insert into app_users (id, name, username, password, role, outlet_id, active) values
('USR_1', 'Owner (Superadmin)', 'superadmin', 'admin123', 'SUPERADMIN', null, true)
on conflict (username) do update set name = excluded.name;

-- 4. Master Products (KOSONG DEFAULT - Siap Ditambah Sendiri)
create table if not exists products (
    id text primary key default ('PRD_' || gen_random_uuid()),
    name text not null,
    category text not null,
    price numeric not null,
    image text,
    recipe jsonb default '[]'::jsonb,
    active boolean default true,
    created_at timestamp with time zone default now()
);

-- 5. Master Ingredients (KOSONG DEFAULT - Siap Ditambah Sendiri)
create table if not exists ingredients (
    id text primary key default ('ING_' || gen_random_uuid()),
    name text not null,
    category text not null,
    unit text not null,
    min_stock numeric default 0,
    created_at timestamp with time zone default now()
);

-- 6. Product Stocks per Outlet
create table if not exists product_stocks (
    outlet_id text not null,
    product_id text not null,
    stock numeric not null default 0,
    primary key (outlet_id, product_id)
);

-- 7. Ingredient Stocks per Outlet
create table if not exists ingredient_stocks (
    outlet_id text not null,
    ingredient_id text not null,
    stock numeric not null default 0,
    primary key (outlet_id, ingredient_id)
);

-- 8. Transactions (KOSONG DEFAULT - Tercatat Otomatis dari Kasir)
create table if not exists transactions (
    id text primary key,
    outlet_id text,
    cashier_id text,
    cashier_name text not null,
    subtotal numeric not null default 0,
    tax numeric not null default 0,
    total numeric not null default 0,
    method text not null default 'Tunai',
    paid numeric not null default 0,
    change numeric not null default 0,
    items jsonb default '[]'::jsonb,
    created_at timestamp with time zone default now()
);

-- 9. Transaction Items (Rincian Item Per Struk)
create table if not exists transaction_items (
    id uuid default gen_random_uuid() primary key,
    transaction_id text,
    product_id text,
    product_name text not null,
    price numeric not null default 0,
    qty integer not null default 1,
    subtotal numeric not null default 0
);

-- 10. Mutation Log for Raw Materials
create table if not exists ingredient_mutation_logs (
    id text primary key,
    outlet_id text,
    ingredient_id text,
    ingredient_name text not null,
    type text not null,
    delta text not null,
    note text,
    created_at timestamp with time zone default now()
);

-- 11. Bulletproof Atomic POS Checkout RPC Function
create or replace function process_pos_transaction(payload jsonb)
returns jsonb
language plpgsql
security definer
as $$
declare
    v_tx_id text;
    v_outlet_id text;
    v_cashier_id text;
    v_cashier_name text;
    v_subtotal numeric;
    v_tax numeric;
    v_total numeric;
    v_method text;
    v_paid numeric;
    v_change numeric;
    item jsonb;
    ing_item jsonb;
begin
    -- Tentukan ID Transaksi
    if payload->>'id' is not null and length(payload->>'id') > 0 then
        v_tx_id := payload->>'id';
    else
        v_tx_id := 'TRX-' || to_char(now(), 'YYYYMMDD') || '-' || substr(md5(random()::text), 1, 6);
    end if;

    v_outlet_id := coalesce(payload->>'outletId', 'OUTLET_1');
    v_cashier_id := coalesce(payload->>'cashierId', 'USR_1');
    v_cashier_name := coalesce(payload->>'cashierName', 'Kasir');
    v_subtotal := coalesce((payload->>'subtotal')::numeric, 0);
    v_tax := coalesce((payload->>'tax')::numeric, 0);
    v_total := coalesce((payload->>'total')::numeric, 0);
    v_method := coalesce(payload->>'method', 'Tunai');
    v_paid := coalesce((payload->>'paid')::numeric, v_total);
    v_change := coalesce((payload->>'change')::numeric, 0);

    -- Simpan Transaksi Utama
    insert into transactions (id, outlet_id, cashier_id, cashier_name, subtotal, tax, total, method, paid, change, items, created_at)
    values (v_tx_id, v_outlet_id, v_cashier_id, v_cashier_name, v_subtotal, v_tax, v_total, v_method, v_paid, v_change, payload->'items', now())
    on conflict (id) do nothing;

    -- Simpan Item Produk & Update Stok
    if payload ? 'items' and jsonb_array_length(payload->'items') > 0 then
        for item in select * from jsonb_array_elements(payload->'items') loop
            insert into transaction_items (transaction_id, product_id, product_name, price, qty, subtotal)
            values (
                v_tx_id,
                coalesce(item->>'productId', ''),
                coalesce(item->>'name', 'Produk'),
                coalesce((item->>'price')::numeric, 0),
                coalesce((item->>'qty')::int, 1),
                coalesce(((item->>'price')::numeric * (item->>'qty')::int), 0)
            );

            if item->>'productId' is not null and length(item->>'productId') > 0 then
                insert into product_stocks (outlet_id, product_id, stock)
                values (v_outlet_id, item->>'productId', 0)
                on conflict (outlet_id, product_id) do update
                set stock = greatest(0, product_stocks.stock - coalesce((item->>'qty')::numeric, 1));
            end if;
        end loop;
    end if;

    -- Potong Stok Bahan Baku (Resep) jika ada
    if payload ? 'requiredIngredients' and jsonb_array_length(payload->'requiredIngredients') > 0 then
        for ing_item in select * from jsonb_array_elements(payload->'requiredIngredients') loop
            if ing_item->>'ingredientId' is not null and length(ing_item->>'ingredientId') > 0 then
                insert into ingredient_stocks (outlet_id, ingredient_id, stock)
                values (v_outlet_id, ing_item->>'ingredientId', 0)
                on conflict (outlet_id, ingredient_id) do update
                set stock = greatest(0, ingredient_stocks.stock - coalesce((ing_item->>'qty')::numeric, 0));

                insert into ingredient_mutation_logs (id, outlet_id, ingredient_id, ingredient_name, type, delta, note, created_at)
                values (
                    'MUT-' || to_char(now(), 'YYYYMMDD') || '-' || substr(md5(random()::text), 1, 6),
                    v_outlet_id,
                    ing_item->>'ingredientId',
                    coalesce(ing_item->>'name', 'Bahan Baku'),
                    'Penjualan Kasir (-)',
                    '-' || coalesce(ing_item->>'qty', '0') || ' ' || coalesce(ing_item->>'unit', ''),
                    'Auto BOM: ' || v_tx_id,
                    now()
                );
            end if;
        end loop;
    end if;

    return jsonb_build_object(
        'success', true,
        'transactionId', v_tx_id,
        'total', v_total
    );
end;
$$;

-- 12. Nonaktifkan Row Level Security (RLS) agar POS Bebas Akses (Full Speed)
alter table outlets disable row level security;
alter table app_users disable row level security;
alter table products disable row level security;
alter table ingredients disable row level security;
alter table product_stocks disable row level security;
alter table ingredient_stocks disable row level security;
alter table transactions disable row level security;
alter table transaction_items disable row level security;
alter table ingredient_mutation_logs disable row level security;

-- 13. Daftarkan Tabel ke Supabase Realtime Replication
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'transactions') then
    alter publication supabase_realtime add table transactions;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'product_stocks') then
    alter publication supabase_realtime add table product_stocks;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'ingredient_stocks') then
    alter publication supabase_realtime add table ingredient_stocks;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'products') then
    alter publication supabase_realtime add table products;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'ingredients') then
    alter publication supabase_realtime add table ingredients;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'app_users') then
    alter publication supabase_realtime add table app_users;
  end if;
end $$;
