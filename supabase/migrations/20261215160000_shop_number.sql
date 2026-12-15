-- The carrier's number the phone reads on a shop's page for a parcel the server follows from that shop's share link
-- (Amazon's, whose shared page names the carrier that delivers it but never its number): a reading may carry it
-- (p_values' shop_number), and the parcel keeps it in shop_number. The check asks that carrier with it as the
-- parcel's delivery partner, and follows the parcel there once it has scanned it (src/server/shopImport/readings.ts).
--
-- Apply this before deploying the server that reads the new column. The server before it keeps working: it sends no
-- shop_number and reads no new column.

alter table public.packages
  add column shop_number text
    constraint packages_shop_number_check check (shop_number ~ '^[A-Z0-9]{4,40}$');

comment on column public.packages.shop_number is
  'For a parcel the server follows from a shop''s share link (amazon-order), the delivery carrier''s number the phone read on the shop''s page: the check asks that carrier with it.';

-- Writes a reading on a parcel imported from a shop, which the caller has found and locked: p_events (rows as
-- tracking_events stores them, the phone's own alone) for a parcel only the phone follows, p_values its
-- current_stage, last_status_text and expected_delivery, or the shop_number of a parcel the server follows from a
-- share link, and p_updates kept in shop_updates.
create or replace function private.write_shop_reading(
  p_package_id uuid,
  p_read_at timestamptz,
  p_values jsonb,
  p_events jsonb,
  p_updates jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(p_values) is distinct from 'object'
      or jsonb_typeof(p_events) is distinct from 'array'
      or (p_updates is not null and jsonb_typeof(p_updates) is distinct from 'array')
      or (p_values - array['current_stage', 'last_status_text', 'expected_delivery', 'shop_number']) <> '{}'::jsonb then
    raise exception 'Invalid shop reading' using errcode = '22023';
  end if;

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
    shop_number = case when p_values ? 'shop_number' and carrier = 'amazon-order' then p_values->>'shop_number' else shop_number end,
    shop_read_at = greatest(p_read_at, coalesce(shop_read_at, p_read_at)),
    shop_paused = null,
    shop_updates = p_updates
  where id = p_package_id;
end;
$$;
revoke all on function private.write_shop_reading(uuid, timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;

notify pgrst, 'reload schema';
insert into public.applied_migrations (name) values ('20261215160000_shop_number') on conflict do nothing;
