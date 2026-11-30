-- ====================================================================
-- NUSANTARAPOS - DATABASE SCHEMA & ULTRA-LIGHTWEIGHT RPC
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
on conflict (id) do nothing;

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
on conflict (username) do nothing;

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

create table if not exists ingredients (
    id text primary key default ('ING_' || gen_random_uuid()),
    name text not null,
    category text not null,
    unit text not null,
    min_stock numeric default 0,
    created_at timestamp with time zone default now()
);

-- 5. Stocks per Outlet
create table if not exists product_stocks (
    outlet_id text references outlets(id) on delete cascade,
    product_id text references products(id) on delete cascade,
    stock numeric default 0,
    primary key (outlet_id, product_id)
);

create table if not exists ingredient_stocks (
    outlet_id text references outlets(id) on delete cascade,
    ingredient_id text references ingredients(id) on delete cascade,
    stock numeric default 0,
    primary key (outlet_id, ingredient_id)
);

-- 6. Transactions
create table if not exists transactions (
    id text primary key,
    outlet_id text references outlets(id),
    cashier_id text references app_users(id),
    cashier_name text,
    subtotal numeric not null,
    tax numeric not null,
    total numeric not null,
    method text not null,
    paid numeric not null,
    change numeric not null,
    items jsonb not null,
    created_at timestamp with time zone default now()
);

create index if not exists idx_tx_outlet_date on transactions (outlet_id, created_at desc);

-- ====================================================================
-- ULTRA-LIGHTWEIGHT RPC: ATOMIC CHECKOUT IN A SINGLE REQUEST
-- ====================================================================
create or replace function process_pos_transaction(payload jsonb)
returns jsonb
language plpgsql
as $$
declare
    v_outlet_id text := payload->>'outletId';
    v_item record;
    v_current_stock numeric;
    v_ingredient record;
    v_ing_current_stock numeric;
    v_tx_id text;
begin
    v_tx_id := 'TRX-' || to_char(now(), 'YYYYMMDD') || '-' || substring(gen_random_uuid()::text, 1, 6);

    -- 1. Deduct Product Stocks
    for v_item in select * from jsonb_to_recordset(payload->'items') as x(productId text, name text, qty numeric, price numeric)
    loop
        select stock into v_current_stock
        from product_stocks
        where outlet_id = v_outlet_id and product_id = v_item.productId
        for update;

        if v_current_stock is null or v_current_stock < v_item.qty then
            raise exception 'Stok % tidak mencukupi (sisa: %)', v_item.name, coalesce(v_current_stock, 0);
        end if;

        update product_stocks
        set stock = stock - v_item.qty
        where outlet_id = v_outlet_id and product_id = v_item.productId;
    end loop;

    -- 2. Deduct Ingredient Stocks (Bill of Materials)
    for v_ingredient in select * from jsonb_to_recordset(payload->'requiredIngredients') as y(ingredientId text, name text, qty numeric, unit text)
    loop
        select stock into v_ing_current_stock
        from ingredient_stocks
        where outlet_id = v_outlet_id and ingredient_id = v_ingredient.ingredientId
        for update;

        if v_ing_current_stock is null or v_ing_current_stock < v_ingredient.qty then
            raise exception 'Bahan baku % tidak mencukupi (butuh: %, sisa: %)', v_ingredient.name, v_ingredient.qty, coalesce(v_ing_current_stock, 0);
        end if;

        update ingredient_stocks
        set stock = stock - v_ingredient.qty
        where outlet_id = v_outlet_id and ingredient_id = v_ingredient.ingredientId;
    end loop;

    -- 3. Save Transaction
    insert into transactions (
        id, outlet_id, cashier_id, cashier_name, subtotal, tax, total, method, paid, change, items
    ) values (
        v_tx_id,
        v_outlet_id,
        payload->>'cashierId',
        payload->>'cashierName',
        (payload->>'subtotal')::numeric,
        (payload->>'tax')::numeric,
        (payload->>'total')::numeric,
        payload->>'method',
        (payload->>'paid')::numeric,
        (payload->>'change')::numeric,
        payload->'items'
    );

    return jsonb_build_object('success', true, 'transactionId', v_tx_id);
end;
$$;
