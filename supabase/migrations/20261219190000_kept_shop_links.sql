-- A shop's order link is kept with what it names, for as long as that is kept. A link that names no parcel yet stands
-- for an order (`order_id`): the order shows the stage the shop gives it, and takes the parcels the link names once the
-- shop ships. A link that named parcels is followed (`followed_at`): its parcels point to it (`packages.shop_wait_id`)
-- and show the stage the shop gives each (`shop_stage`, the shop's word, never a tracking event), and the server reads
-- it again now and then for the parcels the shop ships later. Its owner opens it from the parcel or the order. The
-- link goes with the order, or with the last of its parcels. Only the server reads the table.

alter table public.shop_waits
  add column order_id uuid references public.parcel_orders (id) on delete set null,
  add column followed_at timestamptz,
  add column numbers text[],
  add column numbers_at timestamptz,
  alter column expires_at drop not null,
  alter column next_check_at drop not null,
  add constraint shop_waits_numbers_check check (
    (numbers is null) = (numbers_at is null) and (numbers is null or cardinality(numbers) between 1 and 20)
  );

comment on column public.shop_waits.order_id is
  'The order that stands for the wait while the link names no parcel: its stage is the shop''s; the wait has no end.';
comment on column public.shop_waits.followed_at is
  'When the link first named parcels: from then on its parcels point to it, and it is read again for later ones.';
comment on column public.shop_waits.numbers is
  'The numbers the link named at its last reading, as letters and digits in capitals: a parcel of the account under one points to it.';

create index shop_waits_order_idx on public.shop_waits (order_id) where order_id is not null;

alter table public.packages
  add column shop_wait_id uuid references public.shop_waits (id) on delete set null,
  add column shop_stage text,
  add column shop_stage_at timestamptz,
  add constraint packages_shop_stage_check
    check (shop_stage in ('ordered', 'preparing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled')),
  add constraint packages_shop_stage_at_check check (shop_stage_at is null or shop_stage is not null);

comment on column public.packages.shop_wait_id is 'The shop''s order link the parcel came from (shop_waits), which its owner opens.';
comment on column public.packages.shop_stage is 'Where the shop''s order page says the parcel stands, in the shop''s word.';

create index packages_shop_wait_idx on public.packages (shop_wait_id) where shop_wait_id is not null;

-- An order deleted takes its link along, unless the link now follows the order's parcel.
create function public.forget_order_shop_waits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.shop_waits where order_id = old.id and followed_at is null;
  return old;
end;
$$;
revoke all on function public.forget_order_shop_waits() from public, anon, authenticated;

create trigger parcel_orders_forget_shop_waits
  before delete on public.parcel_orders
  for each row execute function public.forget_order_shop_waits();

-- As before; an order's link follows the parcel its number makes, which takes the order's stage as the shop's.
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
  kept_link uuid;
begin
  select * into kept from public.parcel_orders where id = p_order_id and user_id = p_user_id for update;
  if not found then
    raise exception 'Order not found' using errcode = 'no_data_found';
  end if;
  select id into kept_link from public.shop_waits
    where order_id = kept.id and link is not null order by created_at limit 1;
  if kept_link is not null then
    update public.shop_waits
      set followed_at = now(), expires_at = null, next_check_at = now() + interval '4 hours', label = kept.label
      where id = kept_link;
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
  if kept_link is not null then
    update public.packages set shop_wait_id = kept_link, shop_stage = kept.stage, shop_stage_at = kept.stage_at
      where id = parcel.id returning * into parcel;
  end if;
  return parcel;
end;
$$;
revoke all on function public.add_account_order_number(uuid, uuid, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.add_account_order_number(uuid, uuid, text, text, text, text, text, text) to service_role;

-- Points the account's parcels to the links read within the day that name their numbers, as a parcel added from a
-- pasted link is, and forgets the followed links that kept no parcel. Returns the parcels pointed.
create function public.attach_shop_link_parcels(p_now timestamptz default now())
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  attached integer;
begin
  update public.packages parcel set shop_wait_id = kept.id
    from public.shop_waits kept
    where kept.numbers is not null and kept.numbers_at > p_now - interval '1 day' and kept.link is not null
      and parcel.user_id = kept.user_id and parcel.shop_wait_id is null
      and upper(regexp_replace(parcel.tracking_number, '[^[:alnum:]]', '', 'g')) = any (kept.numbers);
  get diagnostics attached = row_count;
  delete from public.shop_waits kept
    where kept.followed_at is not null and kept.order_id is null
      and (kept.numbers_at is null or kept.numbers_at <= p_now - interval '1 day')
      and not exists (select 1 from public.packages parcel where parcel.shop_wait_id = kept.id);
  return attached;
end;
$$;
revoke all on function public.attach_shop_link_parcels(timestamptz) from public, anon, authenticated;
grant execute on function public.attach_shop_link_parcels(timestamptz) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261219190000_kept_shop_links') on conflict do nothing;
