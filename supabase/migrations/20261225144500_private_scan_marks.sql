-- A carrier's answer gives a courier's or a recipient's name in a field of its own, by which the server finds it in the
-- scans' words and hides it from those a parcel is shared with. Its next answer can leave the field out, as with another
-- courier or another carrier, while the scans keep their words. The server marks a scan whose words or place hold such a
-- detail when the detail is given (raw_data's private_words and private_place, true and nothing else), and this keeps the
-- mark for as long as the row is there. A link's page reads it; the owner's never does.
--
-- Apply this before deploying the server that marks them: the server before it sets no mark and leaves the two keys out.
--
-- To take it back, once the server that marks them is gone: drop trigger tracking_events_keep_private_marks on
-- public.tracking_events; drop function private.keep_private_marks(), public.mark_private_scans(uuid, text[], text[]); and
-- run parcel_link_view of 20261224025500_link_scan_clocks again. The marks can stay, as nothing else reads them, and so can
-- the two joins, which copy marks alone.

-- Whoever writes a marked row again, a check, a shop's reading or a repair, keeps its marks: only a mark set to false goes.
create function private.keep_private_marks()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.raw_data ? 'private_words' and not new.raw_data ? 'private_words' then
    new.raw_data := new.raw_data || jsonb_build_object('private_words', old.raw_data->'private_words');
  end if;
  if old.raw_data ? 'private_place' and not new.raw_data ? 'private_place' then
    new.raw_data := new.raw_data || jsonb_build_object('private_place', old.raw_data->'private_place');
  end if;
  return new;
end;
$$;
revoke all on function private.keep_private_marks() from public, anon, authenticated;

create trigger tracking_events_keep_private_marks
before update of raw_data on public.tracking_events
for each row when (old.raw_data ?| array['private_words', 'private_place'])
execute function private.keep_private_marks();

-- Marks stored scans a check does not write again, as another carrier's or a provider's copies. It takes the parcel's row
-- first, as a check's own write does, and changes nothing else: neither the parcel nor what counts as its news.
create function public.mark_private_scans(p_package_id uuid, p_words text[], p_places text[])
returns integer
language plpgsql
set search_path = ''
as $$
declare
  marked integer;
begin
  perform 1 from public.packages where id = p_package_id for update;
  update public.tracking_events as event set raw_data = event.raw_data
    || case when event.provider_event_id = any(p_words) then '{"private_words": true}'::jsonb else '{}'::jsonb end
    || case when event.provider_event_id = any(p_places) then '{"private_place": true}'::jsonb else '{}'::jsonb end
  where event.package_id = p_package_id and event.provider_event_id = any(p_words || p_places);
  get diagnostics marked = row_count;
  return marked;
end;
$$;
revoke all on function public.mark_private_scans(uuid, text[], text[]) from public, anon, authenticated;
grant execute on function public.mark_private_scans(uuid, text[], text[]) to service_role;

-- Two parcels that join keep one copy of a scan both have: the copy that stays takes the marks of the one that goes.
do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      ('private.merge_same_parcel(uuid,uuid,text,jsonb)',
'  delete from public.tracking_events gone
  using public.tracking_events twin
',
'  update public.tracking_events twin set raw_data = twin.raw_data
    || case when gone.raw_data->''private_words'' = ''true'' then ''{"private_words": true}''::jsonb else ''{}''::jsonb end
    || case when gone.raw_data->''private_place'' = ''true'' then ''{"private_place": true}''::jsonb else ''{}''::jsonb end
  from public.tracking_events gone
  where gone.package_id = absorbed.id and twin.package_id = kept.id and twin.provider_event_id = gone.provider_event_id
    and gone.raw_data ?| array[''private_words'', ''private_place''];
  delete from public.tracking_events gone
  using public.tracking_events twin
'),
      ('public.link_package_tracking(uuid,uuid)',
'  delete from public.tracking_events earlier
  using public.tracking_events later
',
'  update public.tracking_events later set raw_data = later.raw_data
    || case when earlier.raw_data->''private_words'' = ''true'' then ''{"private_words": true}''::jsonb else ''{}''::jsonb end
    || case when earlier.raw_data->''private_place'' = ''true'' then ''{"private_place": true}''::jsonb else ''{}''::jsonb end
  from public.tracking_events earlier
  where earlier.package_id = p_original_id and later.package_id = p_delivery_id
    and earlier.provider_event_id = later.provider_event_id
    and earlier.raw_data ?| array[''private_words'', ''private_place''];
  delete from public.tracking_events earlier
  using public.tracking_events later
')
    ) as changes (target, was, becomes)
  loop
    -- Each fragment is changed where it is, once: a function that has changed since is not changed blindly.
    definition := pg_get_functiondef(change.target::regprocedure);
    if (length(definition) - length(replace(definition, change.was, ''))) / length(change.was) <> 1 then
      raise exception '% is not the function this migration changes', change.target;
    end if;
    execute replace(definition, change.was, change.becomes);
  end loop;
end $migration$;

-- 20261224025500_link_scan_clocks's, with the two marks of each scan.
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
        'private_words', event.raw_data->'private_words',
        'private_place', event.raw_data->'private_place',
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

insert into public.applied_migrations (name) values ('20261225144500_private_scan_marks') on conflict do nothing;
