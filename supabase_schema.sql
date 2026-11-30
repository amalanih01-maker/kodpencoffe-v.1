-- ====================================================================
-- KODPEN COFFEE - DATABASE SCHEMA, SEED DATA & ATOMIC RPC
-- ====================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 2. Master Outlet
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

-- 3. App Users & RBAC
create table if not exists app_users (
    id text primary key default ('USR_' || gen_random_uuid()),
    name text not null,
    username text unique not null,
    password text not null,
    role text check (role in ('SUPERADMIN', 'KASIR')) not null,
    outlet_id text references outlets(id),
    active boolean default true,
    created_at timestamp with time zone default now()
);

insert into app_users (id, name, username, password, role, outlet_id, active) values
('USR_1', 'Budi Santoso (Owner)', 'superadmin', 'admin123', 'SUPERADMIN', null, true),
('USR_2', 'Siti Aminah', 'kasir1', 'kasir123', 'KASIR', 'OUTLET_1', true),
('USR_3', 'Andi Pratama', 'kasir2', 'kasir123', 'KASIR', 'OUTLET_2', true),
('USR_4', 'Dewi Lestari', 'kasir3', 'kasir123', 'KASIR', 'OUTLET_3', true)
on conflict (username) do update set name = excluded.name, password = excluded.password, role = excluded.role, outlet_id = excluded.outlet_id, active = excluded.active;

-- 4. Master Products & Ingredients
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

insert into products (id, name, category, price, image, recipe, active) values
('PRD_1', 'Kopi Susu Gula Aren', 'Kopi', 22000, 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=500&q=80', '[{"ingredientId": "ING_1", "qty": 18}, {"ingredientId": "ING_4", "qty": 120}, {"ingredientId": "ING_5", "qty": 25}, {"ingredientId": "ING_8", "qty": 1}]'::jsonb, true),
('PRD_2', 'Iced Americano', 'Kopi', 18000, 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=500&q=80', '[{"ingredientId": "ING_1", "qty": 18}, {"ingredientId": "ING_8", "qty": 1}]'::jsonb, true),
('PRD_3', 'Caramel Macchiato', 'Kopi', 28000, 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=500&q=80', '[{"ingredientId": "ING_1", "qty": 18}, {"ingredientId": "ING_4", "qty": 130}, {"ingredientId": "ING_6", "qty": 20}, {"ingredientId": "ING_8", "qty": 1}]'::jsonb, true),
('PRD_4', 'Matcha Latte Premium', 'Non-Kopi', 26000, 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=500&q=80', '[{"ingredientId": "ING_4", "qty": 150}, {"ingredientId": "ING_8", "qty": 1}]'::jsonb, true),
('PRD_5', 'Lychee Iced Tea', 'Non-Kopi', 19000, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=80', '[{"ingredientId": "ING_8", "qty": 1}]'::jsonb, true),
('PRD_6', 'Butter Croissant', 'Snack', 20000, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80', '[]'::jsonb, true)
on conflict (id) do update set name = excluded.name, price = excluded.price, category = excluded.category, image = excluded.image, recipe = excluded.recipe, active = excluded.active;

create table if not exists ingredients (
    id text primary key default ('ING_' || gen_random_uuid()),
    name text not null,
    category text not null,
    unit text not null,
    min_stock numeric default 0,
    created_at timestamp with time zone default now()
);

insert into ingredients (id, name, category, unit, min_stock) values
('ING_1', 'Espresso Beans (House Blend)', 'Kopi', 'gram', 1000),
('ING_2', 'Kental Manis (KSM)', 'Susu & Dairy', 'kaleng', 6),
('ING_3', 'Non-Dairy Creamer', 'Susu & Dairy', 'gram', 800),
('ING_4', 'Susu UHT Full Cream', 'Susu & Dairy', 'ml', 3000),
('ING_5', 'Gula Aren Cair Premium', 'Pemanis & Sirup', 'ml', 1000),
('ING_6', 'Sirup Vanilla', 'Pemanis & Sirup', 'ml', 500),
('ING_8', 'Cup Plastik 16oz + Lid', 'Kemasan', 'pcs', 100)
on conflict (id) do update set name = excluded.name, category = excluded.category, unit = excluded.unit, min_stock = excluded.min_stock;

-- 5. Product Stocks per Outlet
create table if not exists product_stocks (
    outlet_id text references outlets(id) on delete cascade,
    product_id text references products(id) on delete cascade,
    stock integer not null default 0,
    primary key (outlet_id, product_id)
);

insert into product_stocks (outlet_id, product_id, stock) values
('OUTLET_1', 'PRD_1', 25), ('OUTLET_1', 'PRD_2', 20), ('OUTLET_1', 'PRD_3', 15), ('OUTLET_1', 'PRD_4', 18), ('OUTLET_1', 'PRD_5', 22), ('OUTLET_1', 'PRD_6', 14),
('OUTLET_2', 'PRD_1', 18), ('OUTLET_2', 'PRD_2', 12), ('OUTLET_2', 'PRD_3', 8),  ('OUTLET_2', 'PRD_4', 10), ('OUTLET_2', 'PRD_5', 15), ('OUTLET_2', 'PRD_6', 0),
('OUTLET_3', 'PRD_1', 14), ('OUTLET_3', 'PRD_2', 16), ('OUTLET_3', 'PRD_3', 6),  ('OUTLET_3', 'PRD_4', 9),  ('OUTLET_3', 'PRD_5', 11), ('OUTLET_3', 'PRD_6', 8)
on conflict (outlet_id, product_id) do update set stock = excluded.stock;

-- 6. Ingredient Stocks per Outlet
create table if not exists ingredient_stocks (
    outlet_id text references outlets(id) on delete cascade,
    ingredient_id text references ingredients(id) on delete cascade,
    stock numeric not null default 0,
    primary key (outlet_id, ingredient_id)
);

insert into ingredient_stocks (outlet_id, ingredient_id, stock) values
('OUTLET_1', 'ING_1', 5000), ('OUTLET_1', 'ING_2', 24), ('OUTLET_1', 'ING_3', 3000), ('OUTLET_1', 'ING_4', 12000), ('OUTLET_1', 'ING_5', 4500), ('OUTLET_1', 'ING_6', 1500), ('OUTLET_1', 'ING_8', 350),
('OUTLET_2', 'ING_1', 3500), ('OUTLET_2', 'ING_2', 12), ('OUTLET_2', 'ING_3', 1500), ('OUTLET_2', 'ING_4', 8000),  ('OUTLET_2', 'ING_5', 2500), ('OUTLET_2', 'ING_6', 750),  ('OUTLET_2', 'ING_8', 200),
('OUTLET_3', 'ING_1', 800),  ('OUTLET_3', 'ING_2', 4),  ('OUTLET_3', 'ING_3', 600),  ('OUTLET_3', 'ING_4', 2500),  ('OUTLET_3', 'ING_5', 1800), ('OUTLET_3', 'ING_6', 400),  ('OUTLET_3', 'ING_8', 80)
on conflict (outlet_id, ingredient_id) do update set stock = excluded.stock;

-- 7. Transactions & Items
create table if not exists transactions (
    id text primary key,
    outlet_id text references outlets(id),
    cashier_id text references app_users(id),
    cashier_name text not null,
    subtotal numeric not null,
    tax numeric not null,
    total numeric not null,
    method text not null,
    paid numeric not null,
    change numeric not null,
    items jsonb,
    created_at timestamp with time zone default now()
);

create table if not exists transaction_items (
    id uuid default gen_random_uuid() primary key,
    transaction_id text references transactions(id) on delete cascade,
    product_id text references products(id),
    product_name text not null,
    price numeric not null,
    qty integer not null,
    subtotal numeric not null
);

-- 8. Mutation Log for Raw Materials
create table if not exists ingredient_mutation_logs (
    id text primary key,
    outlet_id text references outlets(id),
    ingredient_id text references ingredients(id),
    ingredient_name text not null,
    type text not null,
    delta text not null,
    note text,
    created_at timestamp with time zone default now()
);

-- 9. Bulletproof Atomic POS Checkout RPC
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
    -- 1. Generate Transaction ID (or use client provided ID if available)
    if payload->>'id' is not null and length(payload->>'id') > 0 then
        v_tx_id := payload->>'id';
    else
        v_tx_id := 'TRX-' || to_char(now(), 'YYYYMMDD') || '-' || substr(md5(random()::text), 1, 6);
    end if;

    v_outlet_id := coalesce(payload->>'outletId', 'OUTLET_1');
    v_cashier_id := payload->>'cashierId';
    v_cashier_name := coalesce(payload->>'cashierName', 'Kasir');
    v_subtotal := coalesce((payload->>'subtotal')::numeric, 0);
    v_tax := coalesce((payload->>'tax')::numeric, 0);
    v_total := coalesce((payload->>'total')::numeric, 0);
    v_method := coalesce(payload->>'method', 'Tunai');
    v_paid := coalesce((payload->>'paid')::numeric, v_total);
    v_change := coalesce((payload->>'change')::numeric, 0);

    -- 2. Insert Transaction Record
    insert into transactions (id, outlet_id, cashier_id, cashier_name, subtotal, tax, total, method, paid, change, items, created_at)
    values (v_tx_id, v_outlet_id, v_cashier_id, v_cashier_name, v_subtotal, v_tax, v_total, v_method, v_paid, v_change, payload->'items', now())
    on conflict (id) do nothing;

    -- 3. Insert Items and Deduct Product Stock
    if payload ? 'items' and jsonb_array_length(payload->'items') > 0 then
        for item in select * from jsonb_array_elements(payload->'items') loop
            insert into transaction_items (transaction_id, product_id, product_name, price, qty, subtotal)
            values (
                v_tx_id,
                item->>'productId',
                coalesce(item->>'name', 'Produk'),
                coalesce((item->>'price')::numeric, 0),
                coalesce((item->>'qty')::int, 1),
                coalesce(((item->>'price')::numeric * (item->>'qty')::int), 0)
            );

            -- Upsert Product Stock
            insert into product_stocks (outlet_id, product_id, stock)
            values (v_outlet_id, item->>'productId', greatest(0, 50 - coalesce((item->>'qty')::int, 1)))
            on conflict (outlet_id, product_id) do update
            set stock = greatest(0, product_stocks.stock - coalesce((item->>'qty')::int, 1));
        end loop;
    end if;

    -- 4. Deduct Raw Material Bill of Materials (BOM)
    if payload ? 'requiredIngredients' and jsonb_array_length(payload->'requiredIngredients') > 0 then
        for ing_item in select * from jsonb_array_elements(payload->'requiredIngredients') loop
            -- Upsert Ingredient Stock
            insert into ingredient_stocks (outlet_id, ingredient_id, stock)
            values (v_outlet_id, ing_item->>'ingredientId', greatest(0, 1000 - coalesce((ing_item->>'qty')::numeric, 0)))
            on conflict (outlet_id, ingredient_id) do update
            set stock = greatest(0, ingredient_stocks.stock - coalesce((ing_item->>'qty')::numeric, 0));

            -- Log Mutation
            insert into ingredient_mutation_logs (id, outlet_id, ingredient_id, ingredient_name, type, delta, note, created_at)
            values (
                'MUT-' || to_char(now(), 'YYYYMMDD') || '-' || substr(md5(random()::text), 1, 6),
                v_outlet_id,
                ing_item->>'ingredientId',
                coalesce(ing_item->>'name', 'Bahan Baku'),
                'Penjualan Kasir (-)',
                '-' || coalesce(ing_item->>'qty', '0') || ' ' || coalesce(ing_item->>'unit', ''),
                'Auto BOM TRX: ' || v_tx_id,
                now()
            );
        end loop;
    end if;

    return jsonb_build_object(
        'success', true,
        'transactionId', v_tx_id,
        'total', v_total
    );
end;
$$;

-- 10. Enable Public Access (Row Level Security Off for POS Simplicity)
alter table outlets disable row level security;
alter table app_users disable row level security;
alter table products disable row level security;
alter table ingredients disable row level security;
alter table product_stocks disable row level security;
alter table ingredient_stocks disable row level security;
alter table transactions disable row level security;
alter table transaction_items disable row level security;
alter table ingredient_mutation_logs disable row level security;
