-- Parcels to verify: a parcel an email added from a doubtful code (inboundEmail/shortCodes.ts) is marked until a
-- carrier confirms it or its owner keeps it (src/server/toVerify.ts).
--
-- verify_until is when the mark runs out: a week after the add. verify_context is what the carrier's first answer
-- with scans is checked against (src/server/firstAnswer.ts): when the email came (email_at), and the delivery
-- postcode, its country and the shop the email gave, when it gave them. An answer that contradicts the email deletes
-- the parcel before any of it is stored (delete_contradicted_parcel); one that agrees clears the mark in the same
-- write (apply_tracking_sync takes verify_until, null only). A rename, mute, carrier pick, archive or restore by its
-- owner clears the mark too (the server does). Once the mark runs out, the scheduled run's upkeep archives a parcel
-- with no scan and no confirmed carrier that its owner never kept (put_away_unconfirmed_parcels), and clears any
-- other mark past its end.
--
-- apply_tracking_sync is otherwise copied from 20261108140000_sync_revision_fence.sql.
--
-- Apply this before deploying the server that reads the new columns.

alter table public.packages
  add column verify_until timestamptz,
  add column verify_context jsonb
    constraint packages_verify_context_object check (verify_context is null or jsonb_typeof(verify_context) = 'object');
comment on column public.packages.verify_until is
  'When the mark on a parcel an email added from a doubtful code runs out. Null once a carrier confirmed it, its owner kept it, or it ran out.';
comment on column public.packages.verify_context is
  'What the carrier''s first answer is checked against: email_at, and the email''s postcode, country and shop when it gave them.';

create index packages_verify_until_idx on public.packages (verify_until) where verify_until is not null;

-- Whether the parcel's owner kept it: archived or muted it, wrote it a note, added a file or shared it.
create function private.parcel_kept_by_owner(p_parcel public.packages)
returns boolean
language sql
stable
set search_path = ''
as $$
  select p_parcel.archived_at is not null or p_parcel.notifications_muted or p_parcel.email_muted
    or exists (select from public.package_notes note where note.package_id = p_parcel.id)
    or exists (select from public.package_files file where file.package_id = p_parcel.id)
    or exists (select from public.parcel_links link where link.package_id = p_parcel.id);
$$;
revoke all on function private.parcel_kept_by_owner(public.packages) from public, anon, authenticated;

-- Deletes a parcel to verify whose carrier's first answer contradicts its email, unless its owner kept it or its
-- carrier, number or inputs changed since the check read it. False when it did not.
create function public.delete_contradicted_parcel(p_package_id uuid, p_tracking_generation uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.packages parcel
  where parcel.id = p_package_id and parcel.tracking_generation = p_tracking_generation
    and parcel.verify_until is not null
    and not private.parcel_kept_by_owner(parcel);
  return found;
end;
$$;
revoke all on function public.delete_contradicted_parcel(uuid, uuid) from public, anon, authenticated;
grant execute on function public.delete_contradicted_parcel(uuid, uuid) to service_role;

-- Archives the parcels to verify whose mark ran out with no scan and no confirmed carrier, which their owner never
-- kept, and clears every mark past its end. Returns how many it archived.
create function public.put_away_unconfirmed_parcels()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  put_away integer;
begin
  update public.packages parcel set archived_at = now(), verify_until = null
  where parcel.verify_until <= now()
    and parcel.carrier_data #>> '{routing,confirmed_carrier}' is null
    and not exists (
      select from public.tracking_events event
      where event.package_id = parcel.id and public.is_scan_row(event.provider_event_id, event.raw_data)
    )
    and not private.parcel_kept_by_owner(parcel);
  get diagnostics put_away = row_count;
  update public.packages set verify_until = null where verify_until <= now();
  return put_away;
end;
$$;
revoke all on function public.put_away_unconfirmed_parcels() from public, anon, authenticated;
grant execute on function public.put_away_unconfirmed_parcels() to service_role;

create or replace function public.apply_tracking_sync(
  p_package_id uuid,
  p_tracking_generation uuid,
  p_values jsonb,
  p_events jsonb default '[]'::jsonb,
  p_delete_descriptions text[] default '{}'::text[],
  p_delete_event_ids text[] default '{}'::text[],
  p_sync_revision bigint default null,
  p_new_event_ids text[] default null
)
returns boolean
language plpgsql
set search_path = pg_catalog
as $$
declare
  values_row public.packages;
  current_row public.packages;
  provider_identification boolean;
  held_mark timestamptz;
begin
  select * into current_row from public.packages
  where id = p_package_id and tracking_generation = p_tracking_generation
  for update;
  if not found then return false; end if;
  -- The watermark a stored scan holds, which this sync may drop (release_dropped_watermarks).
  held_mark := public.routing_watermark(current_row.carrier_data);
  if not exists (
    select 1 from public.tracking_events event
    where event.package_id = p_package_id and event.occurred_at = held_mark
      and public.is_scan_row(event.provider_event_id, event.raw_data)
  ) then
    held_mark := null;
  end if;

  if jsonb_typeof(p_values) is distinct from 'object'
      or jsonb_typeof(p_events) is distinct from 'array'
      or (p_values - array[
        'current_stage', 'expected_delivery', 'last_status_text', 'last_synced_at',
        'sync_status', 'sync_error', 'carrier_data', 'carrier', 'tracking_url', 'dpd_postcode', 'verify_until'
      ]) <> '{}'::jsonb
      -- A first answer that confirms a parcel to verify clears its mark; nothing sets one here.
      or (p_values ? 'verify_until' and p_values->'verify_until' <> 'null'::jsonb) then
    raise exception 'Invalid tracking sync payload' using errcode = '22023';
  end if;
  -- Another check wrote the parcel after this one read it: only the scans new to what it read
  -- are stored, unless the parcel holds a row in their minute, which may be the same scan from
  -- another source. The newer write keeps its rows, summary, carrier data and carrier.
  if p_sync_revision is not null and p_sync_revision is distinct from current_row.sync_revision then
    insert into public.tracking_events (
      package_id, provider_event_id, stage, description, location, occurred_at, raw_data
    )
    select p_package_id, event.provider_event_id, event.stage,
      event.description, event.location, event.occurred_at, coalesce(event.raw_data, '{}'::jsonb)
    from jsonb_to_recordset(p_events) as event(
      provider_event_id text, stage text, description text,
      location text, occurred_at timestamptz, raw_data jsonb
    )
    where event.provider_event_id = any(coalesce(p_new_event_ids, '{}'::text[]))
      and event.occurred_at is not null
      and public.is_scan_row(event.provider_event_id, coalesce(event.raw_data, '{}'::jsonb))
      and not exists (
        select 1 from public.tracking_events stored
        where stored.package_id = p_package_id
          and date_trunc('minute', stored.occurred_at) = date_trunc('minute', event.occurred_at)
      )
    on conflict (package_id, provider_event_id) do nothing;
    return null;
  end if;
  if p_values ?| array['carrier', 'tracking_url', 'dpd_postcode'] then
    if not (p_values ?& array['carrier', 'tracking_url', 'dpd_postcode', 'carrier_data'])
      or p_values->>'carrier' is null
      or p_values->>'carrier' = current_row.carrier
      or p_values#>>'{carrier_data,routing,configured_carrier}' is distinct from p_values->>'carrier'
      or current_row.carrier_data->>'original_carrier' is not null
      -- The only hand-off it names is the corrected carrier's, from this very number.
      or (p_values#>>'{carrier_data,original_carrier}' is not null and (
        p_values#>>'{carrier_data,original_carrier}' is distinct from p_values->>'carrier'
        or p_values#>>'{carrier_data,original_tracking_number}' is distinct from current_row.tracking_number)) then
      raise exception 'Invalid automatic carrier correction' using errcode = '22023';
    end if;
    -- Only the trusted sync writer supplies provider identity and number-bound movement.
    provider_identification := current_row.carrier = 'unknown'
      and p_values->>'tracking_url' is null and p_values->>'dpd_postcode' is null
      and p_values#>>'{carrier_data,original_carrier}' is null
      and p_values#>>'{carrier_data,discovered_carrier}' = p_values->>'carrier'
      and p_values#>>'{carrier_data,routing,discovered_carrier}' = p_values->>'carrier'
      and p_values#>>'{carrier_data,routing,preferred_number}' = current_row.tracking_number
      and p_values#>>'{carrier_data,routing,confirmed_carrier}' is null
      and current_row.carrier_data#>>'{routing,confirmed_carrier}' is null
      and p_values#>>'{carrier_data,tracking_provider}' in ('Ship24', 'ParcelsApp', '17TRACK', 'Postal Ninja')
      and jsonb_typeof(p_values#>'{carrier_data,reported_carriers}') = 'array'
      and jsonb_array_length(p_values#>'{carrier_data,reported_carriers}') between 1 and 4
      and not exists (
        select 1 from jsonb_array_elements(p_values#>'{carrier_data,reported_carriers}') reported
        where jsonb_typeof(reported) <> 'string'
      )
      and exists (
        select 1 from jsonb_to_recordset(p_events) as event(stage text, occurred_at timestamptz)
        where event.stage not in ('pending', 'registered')
          and event.occurred_at is not null and event.occurred_at <= now() + interval '1 hour'
        union all
        select 1 from public.tracking_events event
        where event.package_id = p_package_id and event.stage not in ('pending', 'registered')
          and event.occurred_at = (p_values#>>'{carrier_data,routing,last_event_at}')::timestamptz
      );
    if not coalesce(provider_identification, false) then
      if p_values#>>'{carrier_data,routing,confirmed_carrier}' is distinct from p_values->>'carrier'
        or p_values#>>'{carrier_data,routing,confirmed_number}' is distinct from current_row.tracking_number
        or p_values#>>'{carrier_data,auto_changed_from}' is distinct from current_row.carrier
        or p_values#>>'{carrier_data,auto_changed_to}' is distinct from p_values->>'carrier' then
        raise exception 'Invalid automatic carrier correction' using errcode = '22023';
      end if;
      p_values := jsonb_set(p_values, '{carrier_data,auto_changed_at}', to_jsonb(now()));
    else
      p_values := jsonb_set(p_values, '{carrier_data}',
        (p_values->'carrier_data') - array['auto_changed_from', 'auto_changed_to', 'auto_changed_at']);
    end if;
  end if;
  values_row := jsonb_populate_record(null::public.packages, p_values);

  insert into public.tracking_events (
    package_id, provider_event_id, stage, description, location, occurred_at, raw_data
  )
  select p_package_id, event.provider_event_id, event.stage,
    event.description, event.location, event.occurred_at, coalesce(event.raw_data, '{}'::jsonb)
  from jsonb_to_recordset(p_events) as event(
    provider_event_id text, stage text, description text,
    location text, occurred_at timestamptz, raw_data jsonb
  )
  on conflict (package_id, provider_event_id) do update set
    stage = excluded.stage,
    description = excluded.description,
    location = excluded.location,
    occurred_at = excluded.occurred_at,
    raw_data = excluded.raw_data;

  delete from public.tracking_events
  where package_id = p_package_id and description = any(p_delete_descriptions);
  -- Universal copies a carrier's scans absorbed, never a row this batch writes.
  delete from public.tracking_events
  where package_id = p_package_id and provider_event_id = any(p_delete_event_ids)
    and provider_event_id not in (
      select event.provider_event_id from jsonb_to_recordset(p_events) as event(provider_event_id text)
      where event.provider_event_id is not null
    );

  update public.packages set
    current_stage = case when p_values ? 'current_stage' then values_row.current_stage else current_stage end,
    expected_delivery = case when p_values ? 'expected_delivery' then values_row.expected_delivery else expected_delivery end,
    last_status_text = case when p_values ? 'last_status_text' then values_row.last_status_text else last_status_text end,
    last_synced_at = case when p_values ? 'last_synced_at' then values_row.last_synced_at else last_synced_at end,
    sync_status = case when p_values ? 'sync_status' then values_row.sync_status else sync_status end,
    sync_error = case when p_values ? 'sync_error' then values_row.sync_error else sync_error end,
    carrier_data = case when p_values ? 'carrier_data' then values_row.carrier_data else carrier_data end,
    verify_until = case when p_values ? 'verify_until' then null else verify_until end,
    sync_revision = sync_revision + 1
  where id = p_package_id;
  -- Keep ordinary status writes from firing the input-generation trigger.
  if p_values ? 'carrier' then
    update public.packages set carrier = values_row.carrier,
      tracking_url = values_row.tracking_url, dpd_postcode = values_row.dpd_postcode
    where id = p_package_id;
  end if;
  -- A watermark the sync kept, which no scan row holds after it, comes back to the rows left.
  if held_mark is not null then
    perform public.release_dropped_watermarks(array[p_package_id], array[held_mark]);
  end if;
  return true;
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261210010000_parcels_to_verify') on conflict do nothing;
