-- The shop a parcel or an order was bought from (src/lib/shops.ts), as an app's import from the shop, an assistant or a
-- forwarded email names it: any name, a known shop's in its own spelling ("Amazon", "Temu"). Parcels imported from a
-- shop before it take their shop from their site.
--
-- An order without a number also keeps the day it was ordered, and where it stands as its shop or an assistant says
-- (stage: ordered, preparing, shipped, out_for_delivery, delivered or cancelled; null when nobody said), with the time
-- it last changed. keep_account_order keeps one with them; create_account_order stays for the server before it.
-- Numbering an order gives the parcel its shop.
--
-- Apply this before deploying the server that reads the new columns. The server before it keeps working: it reads no
-- new column, and its calls find the functions they called.

alter table public.packages
  add column shop_name text
    constraint packages_shop_name_check check (char_length(shop_name) between 1 and 40 and shop_name ~ '[^[:space:]]');

comment on column public.packages.shop_name is
  'The shop the parcel was bought from, as an import from the shop, an assistant or an email named it; null when none did.';

update public.packages set shop_name = 'Amazon' where shop_site like 'amazon.%' and shop_name is null;

alter table public.parcel_orders
  add column shop_name text
    constraint parcel_orders_shop_name_check check (char_length(shop_name) between 1 and 40 and shop_name ~ '[^[:space:]]'),
  add column ordered_on date,
  add column stage text
    constraint parcel_orders_stage_check check (stage in ('ordered', 'preparing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled')),
  add column stage_at timestamptz;

comment on column public.parcel_orders.shop_name is 'The shop the order was placed with; null when nobody named it.';
comment on column public.parcel_orders.ordered_on is 'The day the order was placed, as its shop shows it.';
comment on column public.parcel_orders.stage is
  'Where the order stands, as its shop or an assistant said: ordered, preparing, shipped, out_for_delivery, delivered or cancelled.';
comment on column public.parcel_orders.stage_at is 'When the stage last changed.';

-- Keeps an order for the account, as create_account_order does, with its shop, the day it was ordered and its stage.
create function public.keep_account_order(
  p_user_id uuid,
  p_label text,
  p_note text default null,
  p_shop_name text default null,
  p_ordered_on date default null,
  p_stage text default null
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
  insert into public.parcel_orders (user_id, label, note, shop_name, ordered_on, stage, stage_at)
  values (p_user_id, normalized_label, normalized_note, normalized_shop, p_ordered_on, p_stage,
          case when p_stage is null then null else now() end)
  returning * into created;
  return created;
end;
$$;
revoke all on function public.keep_account_order(uuid, text, text, text, date, text) from public, anon, authenticated;
grant execute on function public.keep_account_order(uuid, text, text, text, date, text) to service_role;

-- As before, and the parcel takes the order's shop.
create or replace function public.add_account_order_number(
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
  if kept.shop_name is not null then
    update public.packages set shop_name = kept.shop_name where id = parcel.id returning * into parcel;
  end if;
  return parcel;
end;
$$;
revoke all on function public.add_account_order_number(uuid, uuid, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.add_account_order_number(uuid, uuid, text, text, text, text, text, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261213230000_shop_on_parcels_and_orders') on conflict do nothing;
