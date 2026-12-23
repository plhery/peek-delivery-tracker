-- A parcel added from a shop may go back to it: the shop's orders page says so, long after the delivery, which ends every
-- check. The phone's reading of it is kept in shop_return, apart from the parcel's rows and stage: the server shows its
-- steps among the rows (src/server/shopImport/served.ts), and calling the return off leaves the parcel as it was.
--
-- A guest's link also gives its owner, and nobody else, the shop columns: without them no reading for a guest's parcel
-- found its parcel, and none was stored.
--
-- Apply this before deploying the server that reads the new column: the server before it sends no shop_return.

alter table public.packages
  add column shop_return jsonb
    constraint packages_shop_return_check check (jsonb_typeof(shop_return) = 'object');

comment on column public.packages.shop_return is
  'For a parcel an app imported from a shop that goes back to it: when the phone first read that the return started (started_at) and that the shop has it (back_at), with the shop''s words (text, back_text). Null for none, or one called off.';

-- Writes a reading on a parcel imported from a shop, which the caller has found and locked: p_events (rows as
-- tracking_events stores them, the phone's own alone) for a parcel only the phone follows, p_values its
-- current_stage, last_status_text and expected_delivery, or the shop_number of a parcel the server follows from a
-- share link, and p_updates kept in shop_updates. A p_values of shop_return is the orders page's word on the parcel's
-- return, read apart from its Track page: it alone is written, and null forgets it.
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
      or (p_values - array['current_stage', 'last_status_text', 'expected_delivery', 'shop_number', 'shop_return']) <> '{}'::jsonb then
    raise exception 'Invalid shop reading' using errcode = '22023';
  end if;

  if p_values ? 'shop_return' then
    update public.packages set shop_return = nullif(p_values->'shop_return', 'null'::jsonb) where id = p_package_id;
    return;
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

-- 20261222221500_link_return_state's, with the shop columns for the link's owner.
create or replace function public.parcel_link_view(
  p_link_id text,
  p_owner_key_hash text default null,
  p_touch boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  link public.parcel_links;
  package public.packages;
  forget_at timestamptz;
  is_owner boolean;
begin
  select * into link from public.parcel_links where id = p_link_id;
  if not found then return null; end if;
  forget_at := public.parcel_link_forget_at(link);
  if forget_at <= now() then return null; end if;
  is_owner := coalesce(link.owner_key_hash = p_owner_key_hash, false);
  if not link.shared and not is_owner then
    return jsonb_build_object('stopped', true);
  end if;
  if p_touch and link.last_opened_at < now() - interval '5 minutes' then
    update public.parcel_links set last_opened_at = now() where id = link.id
    returning * into link;
    forget_at := public.parcel_link_forget_at(link);
  end if;
  select * into package from public.packages where id = link.package_id;

  return jsonb_build_object(
    'link', jsonb_build_object(
      'id', link.id,
      'owner', is_owner,
      'shared', link.created_by is not null,
      'show_number', link.show_number,
      'gift', link.gift,
      'gift_words', case
        when is_owner or (link.gift and package.current_stage = 'delivered') then link.gift_words
        -- Its sender shows the note and who it is from before delivery: what is inside still waits.
        when link.gift and link.gift_words->'early' = 'true'::jsonb then jsonb_build_object(
          'note', link.gift_words->'note', 'from', link.gift_words->'from', 'early', true
        )
      end,
      'stopped', not link.shared,
      'created_at', link.created_at,
      'forget_at', forget_at
    ),
    -- The columns the server reads, never the whole row: whatever a column added to packages holds stays out.
    'package', jsonb_build_object(
      'id', package.id,
      'tracking_number', package.tracking_number,
      'carrier', package.carrier,
      'created_at', package.created_at,
      'current_stage', package.current_stage,
      'expected_delivery', package.expected_delivery,
      'last_status_text', package.last_status_text,
      'last_synced_at', package.last_synced_at,
      'sync_status', package.sync_status,
      'sync_error', package.sync_error,
      'tracking_url', package.tracking_url,
      'dpd_postcode', package.dpd_postcode,
      'phone_digits', package.phone_digits,
      'carrier_data', package.carrier_data,
      'archived_at', package.archived_at,
      'one_off', package.one_off,
      'lookup', package.user_id is null,
      'tracking_events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', event.id,
        'package_id', event.package_id,
        'stage', event.stage,
        'description', event.description,
        'location', event.location,
        'occurred_at', case when event.provider_event_id like 'app:%'
          then greatest(event.occurred_at, link.created_at) else event.occurred_at end,
        'provider_event_id', event.provider_event_id,
        'point', event.raw_data->'point',
        'time', event.raw_data->>'time',
        'local_time', event.raw_data->>'local_time',
        'observed', event.raw_data->'observed_without_provider_timestamp',
        'universal_provider', event.raw_data->>'universal_provider',
        'recipient_action', event.raw_data->>'recipient_action',
        'return_state', event.raw_data->>'return_state',
        'tie_order', event.raw_data->'tie_order',
        'stage_source', event.raw_data->>'stage_source',
        'kept_stage', event.raw_data->'kept_stage',
        'retimed_from', event.raw_data->>'retimed_from',
        'provider_code', event.raw_data->>'provider_code',
        'written_at', event.raw_data->>'written_at',
        'stored_at', event.created_at
      ) order by event.occurred_at desc)
      from public.tracking_events as event
      where event.package_id = package.id
    ), '[]'::jsonb))
    -- What a shop tells its buyer is its owner's alone.
    || case when is_owner and package.shop_site is not null then jsonb_build_object(
      'shop_site', package.shop_site,
      'shop_read_at', package.shop_read_at,
      'shop_paused', package.shop_paused,
      'shop_updates', package.shop_updates,
      'shop_return', package.shop_return
    ) else '{}'::jsonb end
  );
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223030000_shop_returns') on conflict do nothing;
