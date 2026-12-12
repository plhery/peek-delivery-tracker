-- Import from shops (src/server/shopImport, docs/ARCHITECTURE.md): the apps read a reader's orders in a shop's own
-- pages, signed in on the phone, and add the parcels the reader picks, with added_by 'shop' and the shop's site
-- (shop_site, such as amazon.fr). For those parcels the phone then posts what it reads (apply_shop_reading):
--
-- - on a parcel only the phone can follow (Amazon's own delivery without a link), its updates become the parcel's
--   rows (provider_event_id 'shop:<shop>:<hash>', so a later read of the same update rewrites its row), and the reading
--   sets its stage, status line and expected day;
-- - on a parcel the server follows from a link without places (Amazon's share link), the updates are kept in
--   shop_updates and merged when the parcel is served, so the check, which writes its own rows, never meets them.
--
-- shop_read_at is when the phone last read the parcel; shop_paused why it stopped (signed out, a check to answer,
-- disconnected), cleared by the next reading.
--
-- Apply this before deploying the server that reads the new columns. The server before it keeps working: it reads
-- no new column.

alter table public.packages
  drop constraint packages_added_by_check,
  add constraint packages_added_by_check check (added_by in ('hand', 'scan', 'email', 'assistant', 'link', 'lookup', 'shop')),
  add column shop_site text
    constraint packages_shop_site_check check (char_length(shop_site) <= 40 and shop_site ~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  add column shop_read_at timestamptz,
  add column shop_paused text
    constraint packages_shop_paused_check check (shop_paused in ('signed_out', 'check', 'disconnected')),
  add column shop_updates jsonb
    constraint packages_shop_updates_check check (
      shop_updates is null or (jsonb_typeof(shop_updates) = 'array' and jsonb_array_length(shop_updates) <= 50)
    );

alter table public.shop_waits
  drop constraint shop_waits_added_by_check,
  add constraint shop_waits_added_by_check check (added_by in ('hand', 'scan', 'email', 'assistant', 'link', 'lookup', 'shop'));

comment on column public.packages.added_by is
  'How the parcel came into its account: hand, scan, email, assistant, link (shared), lookup (kept at sign-in) or shop (an app''s import from a shop); null before 20261206050000_parcel_added_by.';
comment on column public.packages.shop_site is
  'For a parcel an app imported from a shop, the shop''s site it came from (amazon.fr): the phone posts readings for it.';
comment on column public.packages.shop_read_at is 'When the phone last read the parcel on its shop''s site.';
comment on column public.packages.shop_paused is
  'Why the phone stopped reading the parcel''s site: signed_out, check (the shop asks to confirm it is you) or disconnected. Null while it reads.';
comment on column public.packages.shop_updates is
  'For a parcel the server follows from a link without places, the updates the phone last read, merged when served.';

create index packages_shop_site_idx on public.packages (user_id, shop_site) where shop_site is not null;

-- Stores a reading for one of the account's parcels from the site. p_events (rows as tracking_events stores them) are
-- written for a parcel only the phone follows; p_values may set its current_stage, last_status_text and
-- expected_delivery. p_updates is kept in shop_updates. Returns false when the account has no such parcel.
create function public.apply_shop_reading(
  p_user_id uuid,
  p_package_id uuid,
  p_site text,
  p_read_at timestamptz,
  p_values jsonb,
  p_events jsonb,
  p_updates jsonb
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_row public.packages;
begin
  if jsonb_typeof(p_values) is distinct from 'object'
      or jsonb_typeof(p_events) is distinct from 'array'
      or (p_updates is not null and jsonb_typeof(p_updates) is distinct from 'array')
      or (p_values - array['current_stage', 'last_status_text', 'expected_delivery']) <> '{}'::jsonb then
    raise exception 'Invalid shop reading' using errcode = '22023';
  end if;
  select * into current_row from public.packages
  where id = p_package_id and user_id = p_user_id and shop_site = p_site
  for update;
  if not found then return false; end if;

  insert into public.tracking_events (package_id, provider_event_id, stage, description, location, occurred_at, raw_data)
  select p_package_id, event.provider_event_id, event.stage, event.description, event.location, event.occurred_at,
    coalesce(event.raw_data, '{}'::jsonb)
  from jsonb_to_recordset(p_events) as event(
    provider_event_id text, stage text, description text, location text, occurred_at timestamptz, raw_data jsonb
  )
  where event.provider_event_id like 'shop:%'
  on conflict (package_id, provider_event_id) do update set
    stage = excluded.stage,
    description = excluded.description,
    location = excluded.location,
    occurred_at = excluded.occurred_at,
    raw_data = excluded.raw_data
  where (tracking_events.stage, tracking_events.description, tracking_events.location, tracking_events.occurred_at)
    is distinct from (excluded.stage, excluded.description, excluded.location, excluded.occurred_at);

  update public.packages set
    current_stage = case when p_values ? 'current_stage' then p_values->>'current_stage' else current_stage end,
    last_status_text = case when p_values ? 'last_status_text' then p_values->>'last_status_text' else last_status_text end,
    expected_delivery = case when p_values ? 'expected_delivery' then p_values->>'expected_delivery' else expected_delivery end,
    shop_read_at = greatest(p_read_at, coalesce(shop_read_at, p_read_at)),
    shop_paused = null,
    shop_updates = p_updates
  where id = p_package_id;
  return true;
end;
$$;
revoke all on function public.apply_shop_reading(uuid, uuid, text, timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.apply_shop_reading(uuid, uuid, text, timestamptz, jsonb, jsonb, jsonb) to service_role;

-- Marks why the phone stopped reading the account's site (null: it reads again), on the parcels from that site still
-- out. Returns how many.
create function public.pause_shop_site(p_user_id uuid, p_site text, p_paused text)
returns integer
language sql
security definer
set search_path = ''
as $$
  with paused as (
    update public.packages set shop_paused = p_paused
    where user_id = p_user_id and shop_site = p_site and archived_at is null
      and shop_paused is distinct from p_paused
    returning 1
  )
  select count(*)::integer from paused;
$$;
revoke all on function public.pause_shop_site(uuid, text, text) from public, anon, authenticated;
grant execute on function public.pause_shop_site(uuid, text, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261212010000_shop_import') on conflict do nothing;
