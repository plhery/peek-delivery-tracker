-- A link's page reads a parcel's scans as the account's does. The server tells a scan stored ahead of its time by the
-- instant its provider gave it (provider_time_iso), and a truck's timed position, as SF Express lists them, from a
-- journey made up at even intervals (timed_position). The account's read gave both, the link's neither.
--
-- Any server can run with it: one that does not read them leaves them out.

-- 20261223030000_shop_returns's, with those two fields of each scan.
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
        'timed_position', event.raw_data->'timed_position',
        'stage_source', event.raw_data->>'stage_source',
        'kept_stage', event.raw_data->'kept_stage',
        'retimed_from', event.raw_data->>'retimed_from',
        'provider_time_iso', event.raw_data->>'provider_time_iso',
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

insert into public.applied_migrations (name) values ('20261224025500_link_scan_clocks') on conflict do nothing;
