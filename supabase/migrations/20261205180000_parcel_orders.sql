-- An order the reader keeps before it has a tracking number ("Shoes from Zalando"): a title and a note, nothing to
-- check. It is not a parcel: nothing that reads parcels sees it, so it is never checked, counted or announced. Adding
-- its number turns it into a parcel through the account's usual add, with its title and note, and the order goes.
-- Only the server reads this table: apps see orders through the API.
create table public.parcel_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80 and label ~ '[^[:space:]]'),
  note text check (char_length(note) between 1 and 1000 and note ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);

create index parcel_orders_user_idx on public.parcel_orders (user_id, created_at);

alter table public.parcel_orders enable row level security;
revoke all on table public.parcel_orders from public, anon, authenticated;
grant all on table public.parcel_orders to service_role;

-- How many of the account's parcels and orders count against its limit: an order counts as an open parcel.
create function private.account_order_count(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.parcel_orders where user_id = p_user_id;
$$;
revoke all on function private.account_order_count(uuid) from public, anon, authenticated;

-- Keeps an order for the account, within the parcels' limit (50 open, 500 in all) counted with its orders.
create function public.create_account_order(p_user_id uuid, p_label text, p_note text default null)
returns public.parcel_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_label constant text := btrim(coalesce(p_label, ''));
  normalized_note constant text := nullif(btrim(coalesce(p_note, '')), '');
  active_count integer;
  total_count integer;
  orders integer;
  created public.parcel_orders;
begin
  if p_user_id is null or exists (select from auth.users where id = p_user_id and is_anonymous) then
    raise exception 'A permanent account is required' using errcode = '42501';
  end if;
  if normalized_label = '' then
    raise exception 'An order needs a title' using errcode = '22023';
  end if;
  if char_length(normalized_label) > 80 then
    raise exception 'Parcel names can be at most 80 characters' using errcode = '22023';
  end if;
  -- The lock create_owned_package takes: an order and a parcel added at once count each other.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select count(*) filter (where archived_at is null), count(*) into active_count, total_count
  from public.packages where user_id = p_user_id;
  orders := private.account_order_count(p_user_id);
  if active_count + orders >= 50 or total_count + orders >= 500 then
    raise exception 'Parcel limit reached' using errcode = 'P0001';
  end if;
  insert into public.parcel_orders (user_id, label, note)
  values (p_user_id, normalized_label, normalized_note)
  returning * into created;
  return created;
end;
$$;
revoke all on function public.create_account_order(uuid, text, text) from public, anon, authenticated;
grant execute on function public.create_account_order(uuid, text, text) to service_role;

-- The account's add counts its orders too. create_owned_package, which each scraper adoption rewrites, counts the
-- parcels alone; with no order this adds nothing to it.
create or replace function public.create_account_package(
  p_user_id uuid,
  p_tracking_number text,
  p_label text,
  p_carrier text,
  p_tracking_url text default null,
  p_dpd_postcode text default null
)
returns public.packages
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  created public.packages;
  -- As create_owned_package normalizes it.
  normalized_tracking constant text := upper(regexp_replace(coalesce(p_tracking_number, ''), '[[:space:].-]', '', 'g'));
  active_count integer;
  total_count integer;
  orders integer;
begin
  if p_user_id is null then
    raise exception 'A permanent account is required' using errcode = '42501';
  end if;
  if exists (
    select from public.packages held
    where held.user_id = p_user_id
      and normalized_tracking in (held.carrier_data ->> 'original_tracking_number', held.carrier_data ->> 'merged_tracking_number')
  ) then
    raise exception 'This tracking number is already in the delivery box' using errcode = 'unique_violation';
  end if;
  orders := private.account_order_count(p_user_id);
  if orders > 0 then
    perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
    select count(*) filter (where archived_at is null), count(*) into active_count, total_count
    from public.packages where user_id = p_user_id;
    if active_count + orders >= 50 or total_count + orders >= 500 then
      raise exception 'Parcel limit reached' using errcode = 'P0001';
    end if;
  end if;
  -- auth.uid() reads this first: create_owned_package acts for the account named here.
  perform set_config('request.jwt.claim.sub', p_user_id::text, true);
  created := public.create_owned_package(p_tracking_number, p_label, p_carrier, p_tracking_url, p_dpd_postcode);
  perform set_config('request.jwt.claim.sub', '', true);
  return created;
end;
$$;
revoke all on function public.create_account_package(uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_account_package(uuid, text, text, text, text, text) to service_role;

-- Gives one of the account's orders its number: the order goes and the parcel comes in its place, through the
-- account's usual add (its checks, its duplicate rules, its limit), named as the order unless `p_label` names it, with
-- the order's note. A refused add keeps the order as it was. Raises no_data_found when the account has no such order.
create function public.add_account_order_number(
  p_user_id uuid,
  p_order_id uuid,
  p_tracking_number text,
  p_label text,
  p_carrier text,
  p_tracking_url text default null,
  p_dpd_postcode text default null,
  p_phone_digits text default null
)
returns public.packages
language plpgsql
security definer
set search_path = ''
as $$
declare
  kept public.parcel_orders;
  parcel public.packages;
begin
  select * into kept from public.parcel_orders where id = p_order_id and user_id = p_user_id for update;
  if not found then
    raise exception 'Order not found' using errcode = 'no_data_found';
  end if;
  -- First, so the parcel takes the order's place in the account's limit.
  delete from public.parcel_orders where id = kept.id;
  parcel := public.create_account_package_with_digits(
    p_user_id, p_tracking_number, coalesce(nullif(btrim(coalesce(p_label, '')), ''), kept.label),
    p_carrier, p_tracking_url, p_dpd_postcode, p_phone_digits
  );
  if kept.note is not null then
    insert into public.package_notes (package_id, user_id, body) values (parcel.id, p_user_id, kept.note);
  end if;
  return parcel;
end;
$$;
revoke all on function public.add_account_order_number(uuid, uuid, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.add_account_order_number(uuid, uuid, text, text, text, text, text, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261205180000_parcel_orders') on conflict do nothing;
