-- =============================================================================
-- AJIO Rebuilt (Reverse.Rebuilt.101) — Stage 11 Checkout & Order Management
-- Incremental migration to run in Supabase SQL Editor after schema.sql
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Extend addresses with address_type ('Home' | 'Work' | 'Other')
-- -----------------------------------------------------------------------------
alter table public.addresses
  add column if not exists address_type text not null default 'Home';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'chk_addresses_type'
  ) then
    alter table public.addresses
      add constraint chk_addresses_type
      check (address_type in ('Home', 'Work', 'Other'));
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 2. Extend orders & order_items for full Stage 11 order lifecycle
-- -----------------------------------------------------------------------------
alter table public.orders
  add column if not exists order_number text,
  add column if not exists mrp_total numeric(10, 2) not null default 0,
  add column if not exists bag_discount numeric(10, 2) not null default 0,
  add column if not exists coupon_code text,
  add column if not exists coupon_discount numeric(10, 2) not null default 0,
  add column if not exists payment_method text not null default 'cod',
  add column if not exists payment_status text not null default 'pending',
  add column if not exists idempotency_key text,
  add column if not exists cancelled_at timestamptz;

-- Align default status to Stage 11 values ('Placed')
alter table public.orders
  alter column status set default 'Placed';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'uq_orders_order_number'
  ) then
    alter table public.orders
      add constraint uq_orders_order_number unique (order_number);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'uq_orders_user_idempotency'
  ) then
    alter table public.orders
      add constraint uq_orders_user_idempotency unique (user_id, idempotency_key);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'chk_orders_status'
  ) then
    alter table public.orders
      add constraint chk_orders_status
      check (status in ('Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'chk_orders_payment_method'
  ) then
    alter table public.orders
      add constraint chk_orders_payment_method
      check (payment_method in ('cod', 'simulated_online'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'chk_orders_payment_status'
  ) then
    alter table public.orders
      add constraint chk_orders_payment_status
      check (payment_status in ('pending', 'simulated_unpaid'));
  end if;
end $$;

create index if not exists idx_orders_user_created_at
  on public.orders(user_id, created_at desc);

alter table public.order_items
  add column if not exists product_slug text,
  add column if not exists brand text,
  add column if not exists image_url text,
  add column if not exists mrp numeric(10, 2),
  add column if not exists line_total numeric(10, 2) not null default 0;

-- -----------------------------------------------------------------------------
-- 3. Transactional RPC: Place Order From Authenticated User's DB Cart
-- Validates auth.uid(), address ownership, cart_items rows & stock, recalculates
-- MRP/bag discount/coupon/delivery/total server-side, prevents duplicate submits
-- via idempotency_key, inserts order & order_items, and clears cart_items atomically.
-- -----------------------------------------------------------------------------
create or replace function public.place_order_from_cart(
  p_address_id uuid,
  p_payment_method text,
  p_coupon_code text default null,
  p_idempotency_key text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing public.orders;
  v_address public.addresses;
  v_order public.orders;
  v_mrp_total numeric(10, 2) := 0;
  v_subtotal numeric(10, 2) := 0;
  v_bag_discount numeric(10, 2) := 0;
  v_coupon_code text := nullif(upper(trim(coalesce(p_coupon_code, ''))), '');
  v_coupon_discount numeric(10, 2) := 0;
  v_after_coupon numeric(10, 2) := 0;
  v_delivery_fee numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_discount_total numeric(10, 2) := 0;
  v_item_count integer := 0;
  v_payment_status text;
  v_order_number text;
  v_shipping_snapshot jsonb;
  v_cart_row record;
begin
  if v_user_id is null then
    raise exception 'Authentication required to place an order.';
  end if;

  if p_payment_method is null or p_payment_method not in ('cod', 'simulated_online') then
    raise exception 'Invalid payment method selected.';
  end if;

  -- Check idempotency key to prevent duplicate submissions
  if p_idempotency_key is not null and trim(p_idempotency_key) <> '' then
    select * into v_existing
    from public.orders
    where user_id = v_user_id
      and idempotency_key = trim(p_idempotency_key)
    limit 1;

    if found then
      return v_existing;
    end if;
  end if;

  -- Verify address belongs to authenticated user
  select * into v_address
  from public.addresses
  where id = p_address_id
    and user_id = v_user_id;

  if not found then
    raise exception 'Selected delivery address was not found or does not belong to your account.';
  end if;

  -- Lock user cart items for transactional consistency & compute totals server-side
  for v_cart_row in
    select *
    from public.cart_items
    where user_id = v_user_id
    order by created_at asc
    for update
  loop
    if v_cart_row.quantity <= 0 or v_cart_row.quantity > v_cart_row.max_stock then
      raise exception 'Insufficient stock or invalid quantity for "%".', v_cart_row.title;
    end if;

    v_item_count := v_item_count + 1;
    v_mrp_total := v_mrp_total + (coalesce(v_cart_row.mrp, v_cart_row.unit_price) * v_cart_row.quantity);
    v_subtotal := v_subtotal + (v_cart_row.unit_price * v_cart_row.quantity);
  end loop;

  if v_item_count = 0 then
    raise exception 'Your shopping bag is empty.';
  end if;

  v_bag_discount := greatest(0, v_mrp_total - v_subtotal);

  -- Trusted server-side coupon rules matching frontend cartSlice.js
  if v_coupon_code = 'NEW30' then
    if v_subtotal >= 1499 then
      v_coupon_discount := least(1000, round(v_subtotal * 0.30));
    else
      v_coupon_code := null;
    end if;
  elsif v_coupon_code = 'AJIO10' then
    if v_subtotal >= 999 then
      v_coupon_discount := least(500, round(v_subtotal * 0.10));
    else
      v_coupon_code := null;
    end if;
  else
    v_coupon_code := null;
  end if;

  v_after_coupon := greatest(0, v_subtotal - v_coupon_discount);
  v_delivery_fee := case when v_after_coupon >= 999 then 0 else 99 end;
  v_discount_total := v_bag_discount + v_coupon_discount;
  v_total := v_after_coupon + v_delivery_fee;

  -- Simulated online payment stays explicitly unpaid until a real gateway exists
  v_payment_status := case
    when p_payment_method = 'simulated_online' then 'simulated_unpaid'
    else 'pending'
  end;

  v_order_number := 'AJIO-' || to_char(now() at time zone 'UTC', 'YYYYMMDD') || '-' ||
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  v_shipping_snapshot := jsonb_build_object(
    'address_id', v_address.id,
    'full_name', v_address.full_name,
    'phone', v_address.phone,
    'address_line1', v_address.address_line1,
    'address_line2', v_address.address_line2,
    'city', v_address.city,
    'state', v_address.state,
    'pincode', v_address.pincode,
    'address_type', v_address.address_type
  );

  insert into public.orders (
    user_id,
    order_number,
    status,
    mrp_total,
    bag_discount,
    coupon_code,
    coupon_discount,
    subtotal,
    discount_total,
    delivery_fee,
    total_amount,
    payment_method,
    payment_status,
    shipping_address,
    idempotency_key
  )
  values (
    v_user_id,
    v_order_number,
    'Placed',
    v_mrp_total,
    v_bag_discount,
    v_coupon_code,
    v_coupon_discount,
    v_subtotal,
    v_discount_total,
    v_delivery_fee,
    v_total,
    p_payment_method,
    v_payment_status,
    v_shipping_snapshot,
    nullif(trim(coalesce(p_idempotency_key, '')), '')
  )
  returning * into v_order;

  insert into public.order_items (
    order_id,
    product_id,
    product_slug,
    brand,
    title,
    image_url,
    size,
    color,
    quantity,
    mrp,
    unit_price,
    line_total
  )
  select
    v_order.id,
    c.product_id,
    c.product_slug,
    c.brand,
    c.title,
    c.image_url,
    nullif(c.size, 'default'),
    nullif(c.color, 'default'),
    c.quantity,
    coalesce(c.mrp, c.unit_price),
    c.unit_price,
    (c.unit_price * c.quantity)
  from public.cart_items c
  where c.user_id = v_user_id;

  -- Clear database cart inside the same transaction
  delete from public.cart_items where user_id = v_user_id;

  return v_order;
end;
$$;

revoke all on function public.place_order_from_cart(uuid, text, text, text) from public;
grant execute on function public.place_order_from_cart(uuid, text, text, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 4. Secure RPC: Cancel Own Order (Only if status is 'Placed' or 'Processing')
-- -----------------------------------------------------------------------------
create or replace function public.cancel_user_order(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders;
begin
  if v_user_id is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_order
  from public.orders
  where id = p_order_id
    and user_id = v_user_id
  for update;

  if not found then
    raise exception 'Order not found or access denied.';
  end if;

  if v_order.status not in ('Placed', 'Processing') then
    raise exception 'Orders in "%" status cannot be cancelled.', v_order.status;
  end if;

  update public.orders
  set status = 'Cancelled',
      cancelled_at = now()
  where id = p_order_id
    and user_id = v_user_id
  returning * into v_order;

  return v_order;
end;
$$;

revoke all on function public.cancel_user_order(uuid) from public;
grant execute on function public.cancel_user_order(uuid) to authenticated;
