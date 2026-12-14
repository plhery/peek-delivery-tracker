-- An order without a tracking number is archived as a parcel is: off the list, in the archive, brought back from there.
-- An archived order no longer counts as an open parcel against the account's 50; every order, archived or not, still
-- counts against its 500 in all. Only the server reads the table and calls these functions (src/server/parcelOrders.ts).
alter table public.parcel_orders add column archived_at timestamptz;
comment on column public.parcel_orders.archived_at is 'When the order was archived; null while it is on the list.';

-- The account's orders that count as open parcels: those not archived.
create or replace function private.account_order_count(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.parcel_orders where user_id = p_user_id and archived_at is null;
$$;
revoke all on function private.account_order_count(uuid) from public, anon, authenticated;

-- All the account's orders, archived ones too, as the 500 in all count them.
create function private.account_order_total(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from public.parcel_orders where user_id = p_user_id;
$$;
revoke all on function private.account_order_total(uuid) from public, anon, authenticated;

-- As before: open orders count against the 50 open parcels, and every order against the 500.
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
  open_orders integer;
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
  orders := private.account_order_total(p_user_id);
  if orders > 0 then
    perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
    select count(*) filter (where archived_at is null), count(*) into active_count, total_count
    from public.packages where user_id = p_user_id;
    open_orders := private.account_order_count(p_user_id);
    if active_count + open_orders >= 50 or total_count + orders >= 500 then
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

-- Keeps an order as before; `p_archived` keeps it archived, as a guest's device brings one it had archived. An archived
-- order needs room in the 500 alone.
drop function public.keep_account_order(uuid, text, text, text, date, text);
create function public.keep_account_order(
  p_user_id uuid,
  p_label text,
  p_note text default null,
  p_shop_name text default null,
  p_ordered_on date default null,
  p_stage text default null,
  p_archived boolean default false
)
returns public.parcel_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_label constant text := btrim(coalesce(p_label, ''));
  normalized_note constant text := nullif(btrim(coalesce(p_note, '')), '');
  normalized_shop constant text := nullif(btrim(coalesce(p_shop_name, '')), '');
  archived constant boolean := coalesce(p_archived, false);
  active_count integer;
  total_count integer;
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
  if (not archived and active_count + private.account_order_count(p_user_id) >= 50)
      or total_count + private.account_order_total(p_user_id) >= 500 then
    raise exception 'Parcel limit reached' using errcode = 'P0001';
  end if;
  insert into public.parcel_orders (user_id, label, note, shop_name, ordered_on, stage, stage_at, archived_at)
  values (p_user_id, normalized_label, normalized_note, normalized_shop, p_ordered_on, p_stage,
          case when p_stage is null then null else now() end, case when archived then now() end)
  returning * into created;
  return created;
end;
$$;
revoke all on function public.keep_account_order(uuid, text, text, text, date, text, boolean) from public, anon, authenticated;
grant execute on function public.keep_account_order(uuid, text, text, text, date, text, boolean) to service_role;

-- Archives one of the account's orders, or brings it back to the list when there is room for it among the 50 open
-- parcels (P0001 otherwise). Archiving one already archived keeps its time. Null when the account has no such order.
create function public.set_account_order_archived(p_user_id uuid, p_order_id uuid, p_archived boolean)
returns public.parcel_orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  kept public.parcel_orders;
  active_count integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  select * into kept from public.parcel_orders where id = p_order_id and user_id = p_user_id for update;
  if not found then
    return null;
  end if;
  if p_archived and kept.archived_at is null then
    update public.parcel_orders set archived_at = now() where id = kept.id returning * into kept;
  elsif not p_archived and kept.archived_at is not null then
    select count(*) into active_count from public.packages where user_id = p_user_id and archived_at is null;
    if active_count + private.account_order_count(p_user_id) >= 50 then
      raise exception 'Parcel limit reached' using errcode = 'P0001';
    end if;
    update public.parcel_orders set archived_at = null where id = kept.id returning * into kept;
  end if;
  return kept;
end;
$$;
revoke all on function public.set_account_order_archived(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.set_account_order_archived(uuid, uuid, boolean) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261214210000_archived_orders') on conflict do nothing;
