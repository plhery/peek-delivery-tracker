-- One parcel under two numbers. Two open parcels of one account and one carrier merge when the carrier's answers tie
-- them to one shipment of exactly one box (`shipment_number` and a one-entry `piece_numbers`), or when the carrier's
-- answer for one parcel's shipment number lists one box and the other's number is that box: the first added keeps the
-- other's scans, notes, files, links and Live Activities, and serves its number too (`merged_*` in its carrier data,
-- which account_tracking_numbers matches). An answer for a box number lists only that box, so it never vouches for
-- the shipment. A shipment of several boxes, or two
-- boxes of one shipment, never merges. Undo puts the other parcel back as it was and keeps the two apart for good.
-- Parcels whose scans alone match, every scan the same wording at the same minute or all of one's among the other's,
-- at least three, are only suggested (`same_parcel_as` on both): the owner merges them or keeps both. The silent merge
-- of an earlier leg into its last-mile parcel (link_package_tracking) is another matter and stays as it is.

create table private.package_merges (
  kept_id uuid primary key references public.packages (id) on delete cascade,
  absorbed_id uuid not null unique,
  user_id uuid not null,
  reason text not null check (reason in ('carrier', 'scans')),
  merged_at timestamptz not null default now(),
  -- What Undo puts back: the parcel's row, the ids of what moved to the kept parcel, the rows that went with it.
  snapshot jsonb not null
);
alter table private.package_merges enable row level security;
revoke all on private.package_merges from public, anon, authenticated;

create table private.parcels_kept_apart (
  first_id uuid not null references public.packages (id) on delete cascade,
  second_id uuid not null references public.packages (id) on delete cascade,
  kept_apart_at timestamptz not null default now(),
  primary key (first_id, second_id),
  check (first_id < second_id)
);
create index parcels_kept_apart_second_idx on private.parcels_kept_apart (second_id);
alter table private.parcels_kept_apart enable row level security;
revoke all on private.parcels_kept_apart from public, anon, authenticated;

-- The shipment and its one box, as the carrier wrote them, when its answer lists exactly one box; null otherwise.
create function private.same_parcel_box(p_data jsonb)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select case
    when jsonb_typeof(p_data -> 'piece_numbers') = 'array' and jsonb_array_length(p_data -> 'piece_numbers') = 1
      and coalesce(btrim(p_data ->> 'shipment_number'), '') <> ''
      and coalesce(btrim(p_data -> 'piece_numbers' ->> 0), '') <> ''
    then array[
      upper(regexp_replace(p_data ->> 'shipment_number', '\s', '', 'g')),
      upper(regexp_replace(p_data -> 'piece_numbers' ->> 0, '\s', '', 'g'))]
  end
$$;

create function private.parcels_are_kept_apart(p_one uuid, p_other uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from private.parcels_kept_apart
    where first_id = least(p_one, p_other) and second_id = greatest(p_one, p_other)
  )
$$;

-- Puts rows back as they were, skipping one whose key is taken again or whose device, subscription or alert went.
create function private.restore_rows(p_table regclass, p_rows jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  item jsonb;
begin
  for item in select value from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    begin
      execute format(
        'insert into %s overriding system value select (jsonb_populate_record(null::%s, $1)).* on conflict do nothing',
        p_table, p_table) using item;
    exception when foreign_key_violation then
      null;
    end;
  end loop;
end;
$$;

-- Merges the second parcel into the first and says whether it did. Both must be the same account's, open, under one
-- carrier, never kept apart, and neither may hold a merge already; the second may not be a linked journey.
create function private.merge_same_parcel(p_kept_id uuid, p_absorbed_id uuid, p_reason text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  kept public.packages;
  absorbed public.packages;
  kept_note text;
  joined_note text;
  attached jsonb := '{}'::jsonb;
  attached_table regclass;
  attached_rows jsonb;
  dropped jsonb;
  moved_events jsonb;
  moved_jobs jsonb;
  moved_attempts jsonb;
  moved_links jsonb;
  stopped_links jsonb;
  removed_alerts jsonb;
  moved_files jsonb;
  delivery_emails jsonb;
  routing_signals jsonb;
  email_note_moved boolean;
  moved_tokens jsonb;
  moved_twins jsonb;
  kept_apart jsonb;
begin
  perform id from public.sync_jobs where package_id in (p_kept_id, p_absorbed_id) order by id for update;
  perform id from public.packages where id in (p_kept_id, p_absorbed_id) order by id for update;
  select * into kept from public.packages where id = p_kept_id;
  select * into absorbed from public.packages where id = p_absorbed_id;
  if kept.id is null or absorbed.id is null or kept.id = absorbed.id
    or kept.user_id is null or kept.user_id is distinct from absorbed.user_id
    or kept.carrier is distinct from absorbed.carrier
    or kept.archived_at is not null or absorbed.archived_at is not null or kept.one_off or absorbed.one_off
    or kept.carrier_data ? 'merged_package_id' or absorbed.carrier_data ? 'merged_package_id'
    or absorbed.carrier_data ? 'original_package_id'
    or private.parcels_are_kept_apart(kept.id, absorbed.id) then
    return false;
  end if;

  -- The rows that go with the parcel, as they are now.
  foreach attached_table in array array['public.live_activity_update_tokens', 'private.hand_stage_changes',
      'public.email_added_push_deliveries', 'public.assistant_added_push_deliveries', 'public.package_twin_numbers',
      'public.package_notes', 'public.peek_ai_call_cases', 'public.package_email_notes', 'public.handoff_rechecks']::regclass[] loop
    execute format('select coalesce(jsonb_agg(to_jsonb(t)), ''[]'') from %s t where t.package_id = $1', attached_table)
      into attached_rows using absorbed.id;
    attached := attached || jsonb_build_object(attached_table::text, attached_rows);
  end loop;
  -- The pairs the owner kept apart go with the parcel; Undo puts them back.
  select coalesce(jsonb_agg(to_jsonb(pair)), '[]') into kept_apart
  from private.parcels_kept_apart pair where absorbed.id in (pair.first_id, pair.second_id);
  -- A Live Activity on the other parcel goes on with the kept one, unless that device follows it already, and the
  -- numbers an email named with the other parcel's stay the account's.
  with moved as (
    update public.live_activity_update_tokens as token set package_id = kept.id
    where token.package_id = absorbed.id
      and not exists (select 1 from public.live_activity_update_tokens as own where own.package_id = kept.id and own.device_id = token.device_id)
    returning token.id
  )
  select coalesce(jsonb_agg(id), '[]') into moved_tokens from moved;
  with moved as (
    update public.package_twin_numbers as twin set package_id = kept.id
    where twin.package_id = absorbed.id
      and not exists (select 1 from public.package_twin_numbers as own
        where own.package_id = kept.id and own.earlier = twin.earlier and own.later = twin.later)
    returning twin.earlier, twin.later
  )
  select coalesce(jsonb_agg(jsonb_build_object('earlier', earlier, 'later', later)), '[]') into moved_twins from moved;

  -- A scan both numbers show stays once, the kept parcel's copy with the receipts of either, so no channel announces
  -- it twice. The other copy is kept here, with its receipts, for Undo.
  select coalesce(jsonb_agg(to_jsonb(gone) || jsonb_build_object(
      'push', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.push_deliveries r where r.event_id = gone.id),
      'native', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.native_push_deliveries r where r.event_id = gone.id),
      'alerts', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.parcel_link_alert_deliveries r where r.event_id = gone.id),
      'live', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from public.live_activity_event_deliveries r where r.event_id = gone.id))), '[]')
  into dropped
  from public.tracking_events gone
  join public.tracking_events twin on twin.package_id = kept.id and twin.provider_event_id = gone.provider_event_id
  where gone.package_id = absorbed.id;
  insert into public.push_deliveries (subscription_id, event_id, sent_at)
  select receipt.subscription_id, twin.id, receipt.sent_at
  from public.tracking_events gone
  join public.tracking_events twin on twin.package_id = kept.id and twin.provider_event_id = gone.provider_event_id
  join public.push_deliveries receipt on receipt.event_id = gone.id
  where gone.package_id = absorbed.id
  on conflict (subscription_id, event_id) do nothing;
  insert into public.native_push_deliveries (device_id, event_id, sent_at)
  select receipt.device_id, twin.id, receipt.sent_at
  from public.tracking_events gone
  join public.tracking_events twin on twin.package_id = kept.id and twin.provider_event_id = gone.provider_event_id
  join public.native_push_deliveries receipt on receipt.event_id = gone.id
  where gone.package_id = absorbed.id
  on conflict (device_id, event_id) do nothing;
  insert into public.parcel_link_alert_deliveries (alert_id, event_id, sent_at)
  select receipt.alert_id, twin.id, receipt.sent_at
  from public.tracking_events gone
  join public.tracking_events twin on twin.package_id = kept.id and twin.provider_event_id = gone.provider_event_id
  join public.parcel_link_alert_deliveries receipt on receipt.event_id = gone.id
  where gone.package_id = absorbed.id
  on conflict (alert_id, event_id) do nothing;
  delete from public.tracking_events gone
  using public.tracking_events twin
  where gone.package_id = absorbed.id and twin.package_id = kept.id and twin.provider_event_id = gone.provider_event_id;
  with moved as (update public.tracking_events set package_id = kept.id where package_id = absorbed.id returning id)
  select coalesce(jsonb_agg(id), '[]') into moved_events from moved;
  update public.live_activity_event_deliveries set package_id = kept.id where package_id = absorbed.id;

  with moved as (update public.sync_jobs set package_id = kept.id where package_id = absorbed.id returning id)
  select coalesce(jsonb_agg(id), '[]') into moved_jobs from moved;
  with moved as (update public.tracking_sync_attempts set package_id = kept.id where package_id = absorbed.id returning id)
  select coalesce(jsonb_agg(id), '[]') into moved_attempts from moved;
  select coalesce(jsonb_agg(id), '[]') into delivery_emails from public.delivery_emails where package_id = absorbed.id;
  update public.delivery_emails set package_id = kept.id
  where package_id = absorbed.id
    and not exists (select 1 from public.delivery_emails where package_id = kept.id);
  select coalesce(jsonb_agg(id), '[]') into routing_signals from public.tracking_routing_signals where package_id = absorbed.id;

  -- An owner sharing both parcels keeps the kept parcel's live link: the other stops, and its alerts go.
  select coalesce(jsonb_agg(to_jsonb(alert) || jsonb_build_object('receipts', (
      select coalesce(jsonb_agg(to_jsonb(receipt)), '[]') from public.parcel_link_alert_deliveries receipt
      where receipt.alert_id = alert.id))), '[]') into removed_alerts
  from public.parcel_link_alerts as alert
  join public.parcel_links as stopping on stopping.id = alert.link_id
  where stopping.package_id = absorbed.id and stopping.created_by is not null and stopping.shared
    and exists (
      select 1 from public.parcel_links as live
      where live.package_id = kept.id and live.created_by = stopping.created_by and live.shared
    );
  delete from public.parcel_link_alerts as alert
  using public.parcel_links as stopping
  where alert.link_id = stopping.id
    and stopping.package_id = absorbed.id and stopping.created_by is not null and stopping.shared
    and exists (
      select 1 from public.parcel_links as live
      where live.package_id = kept.id and live.created_by = stopping.created_by and live.shared
    );
  with stopped as (
    update public.parcel_links as stopping set shared = false, stopped_at = now()
    where stopping.package_id = absorbed.id and stopping.created_by is not null and stopping.shared
      and exists (
        select 1 from public.parcel_links as live
        where live.package_id = kept.id and live.created_by = stopping.created_by and live.shared
      )
    returning id
  )
  select coalesce(jsonb_agg(id), '[]') into stopped_links from stopped;
  with moved as (update public.parcel_links set package_id = kept.id where package_id = absorbed.id returning id)
  select coalesce(jsonb_agg(id), '[]') into moved_links from moved;

  -- The owner's notes join, the kept parcel's first; the files go along, and what the emails said when the kept
  -- parcel has none of its own.
  select body into kept_note from public.package_notes where package_id = kept.id;
  insert into public.package_notes as note (package_id, user_id, body)
  select kept.id, other.user_id, other.body
  from public.package_notes as other
  where other.package_id = absorbed.id
  on conflict (package_id) do update
    set body = case when note.body = excluded.body then note.body
      else regexp_replace(left(note.body || E'\n\n' || excluded.body, 1000), '[[:space:]]+$', '') end,
      updated_at = now()
  returning body into joined_note;
  with moved as (update public.package_files set package_id = kept.id where package_id = absorbed.id returning id)
  select coalesce(jsonb_agg(id), '[]') into moved_files from moved;
  with moved as (
    update public.package_email_notes set package_id = kept.id
    where package_id = absorbed.id
      and not exists (select 1 from public.package_email_notes as own where own.package_id = kept.id)
    returning package_id
  )
  select exists (select 1 from moved) into email_note_moved;

  update public.packages set
    label = case when btrim(kept.label) = '' then absorbed.label else kept.label end,
    created_at = least(kept.created_at, absorbed.created_at),
    notifications_muted = kept.notifications_muted or absorbed.notifications_muted,
    email_muted = kept.email_muted or absorbed.email_muted,
    tracking_generation = gen_random_uuid(),
    carrier_data = (coalesce(kept.carrier_data, '{}'::jsonb) - 'same_parcel_as') || jsonb_strip_nulls(jsonb_build_object(
      'merged_package_id', absorbed.id,
      'merged_tracking_number', absorbed.tracking_number,
      'merged_tracking_url', absorbed.tracking_url,
      'merged_label', nullif(btrim(absorbed.label), ''),
      'merged_at', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
      'merged_reason', p_reason
    ))
  where id = kept.id;
  delete from public.packages where id = absorbed.id;

  insert into private.package_merges (kept_id, absorbed_id, user_id, reason, snapshot)
  values (kept.id, absorbed.id, kept.user_id, p_reason, jsonb_build_object(
    'parcel', to_jsonb(absorbed),
    'kept', jsonb_build_object('label', kept.label, 'created_at', kept.created_at,
      'notifications_muted', kept.notifications_muted, 'email_muted', kept.email_muted),
    'kept_note', kept_note,
    'joined_note', joined_note,
    'attached', attached,
    'dropped_events', dropped,
    'events', moved_events,
    'jobs', moved_jobs,
    'attempts', moved_attempts,
    'delivery_emails', delivery_emails,
    'routing_signals', routing_signals,
    'links', moved_links,
    'stopped_links', stopped_links,
    'removed_alerts', removed_alerts,
    'files', moved_files,
    'email_note_moved', email_note_moved,
    'tokens', moved_tokens,
    'twins', moved_twins,
    'kept_apart', kept_apart
  ));
  return true;
end;
$$;

-- Puts the merged parcel back as it was, keeps the two apart, and gives its id; null when the parcel holds no merge.
create function private.undo_same_parcel_merge(p_kept_id uuid)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  merged_row private.package_merges;
  kept public.packages;
  absorbed public.packages;
  saved jsonb;
  attached record;
  merged_muted boolean;
  merged_email_muted boolean;
begin
  perform id from public.sync_jobs where package_id = p_kept_id order by id for update;
  select * into kept from public.packages where id = p_kept_id for update;
  select * into merged_row from private.package_merges where kept_id = p_kept_id for update;
  if kept.id is null or merged_row.kept_id is null then
    return null;
  end if;
  saved := merged_row.snapshot;
  absorbed := jsonb_populate_record(null::public.packages, saved -> 'parcel');
  absorbed.carrier_data := coalesce(absorbed.carrier_data, '{}'::jsonb) - 'same_parcel_as';
  if exists (
    select 1 from public.packages
    where id = absorbed.id or (user_id = absorbed.user_id and tracking_number = absorbed.tracking_number)
  ) then
    raise exception 'The parcel was added again' using errcode = '23505';
  end if;

  insert into public.packages select (absorbed).*;
  -- The insert stamps it as just owned and writes the placeholder scan a new parcel starts with: it has its own.
  update public.packages set owned_since = absorbed.owned_since, seen_at = absorbed.seen_at where id = absorbed.id;
  delete from public.tracking_events where package_id = absorbed.id;

  update public.tracking_events set package_id = absorbed.id
  where package_id = kept.id and id::text in (select jsonb_array_elements_text(saved -> 'events'));
  update public.live_activity_event_deliveries set package_id = absorbed.id
  where package_id = kept.id and event_id::text in (select jsonb_array_elements_text(saved -> 'events'));
  perform private.restore_rows('public.tracking_events', saved -> 'dropped_events');
  perform private.restore_rows('public.push_deliveries',
    (select coalesce(jsonb_agg(receipt), '[]') from jsonb_array_elements(saved -> 'dropped_events') gone,
      jsonb_array_elements(gone -> 'push') receipt));
  perform private.restore_rows('public.native_push_deliveries',
    (select coalesce(jsonb_agg(receipt), '[]') from jsonb_array_elements(saved -> 'dropped_events') gone,
      jsonb_array_elements(gone -> 'native') receipt));
  perform private.restore_rows('public.live_activity_event_deliveries',
    (select coalesce(jsonb_agg(receipt), '[]') from jsonb_array_elements(saved -> 'dropped_events') gone,
      jsonb_array_elements(gone -> 'live') receipt));

  update public.sync_jobs set package_id = absorbed.id
  where package_id = kept.id and id::text in (select jsonb_array_elements_text(saved -> 'jobs'));
  update public.tracking_sync_attempts set package_id = absorbed.id
  where package_id = kept.id and id::text in (select jsonb_array_elements_text(saved -> 'attempts'));
  update public.delivery_emails set package_id = absorbed.id
  where (package_id = kept.id or package_id is null)
    and id::text in (select jsonb_array_elements_text(saved -> 'delivery_emails'));
  update public.tracking_routing_signals set package_id = absorbed.id
  where package_id is null and id::text in (select jsonb_array_elements_text(saved -> 'routing_signals'));
  update public.parcel_links set package_id = absorbed.id
  where package_id = kept.id and id::text in (select jsonb_array_elements_text(saved -> 'links'));
  update public.parcel_links set shared = true, stopped_at = null
  where package_id = absorbed.id and not shared and id::text in (select jsonb_array_elements_text(saved -> 'stopped_links'));
  perform private.restore_rows('public.parcel_link_alerts', saved -> 'removed_alerts');
  perform private.restore_rows('public.parcel_link_alert_deliveries',
    (select coalesce(jsonb_agg(receipt), '[]') from jsonb_array_elements(saved -> 'removed_alerts') alert,
      jsonb_array_elements(alert -> 'receipts') receipt));
  perform private.restore_rows('public.parcel_link_alert_deliveries',
    (select coalesce(jsonb_agg(receipt), '[]') from jsonb_array_elements(saved -> 'dropped_events') gone,
      jsonb_array_elements(gone -> 'alerts') receipt));
  update public.package_files set package_id = absorbed.id
  where package_id = kept.id and id::text in (select jsonb_array_elements_text(saved -> 'files'));
  if (saved ->> 'email_note_moved')::boolean then
    update public.package_email_notes set package_id = absorbed.id where package_id = kept.id;
  end if;
  -- The kept parcel's note goes back to its own words, unless the owner wrote it since.
  if saved ->> 'joined_note' is not null then
    if saved ->> 'kept_note' is null then
      delete from public.package_notes where package_id = kept.id and body = saved ->> 'joined_note';
    else
      update public.package_notes set body = saved ->> 'kept_note', updated_at = now()
      where package_id = kept.id and body = saved ->> 'joined_note';
    end if;
  end if;
  update public.live_activity_update_tokens set package_id = absorbed.id
  where package_id = kept.id and id::text in (select jsonb_array_elements_text(coalesce(saved -> 'tokens', '[]')));
  update public.package_twin_numbers as twin set package_id = absorbed.id
  from jsonb_to_recordset(coalesce(saved -> 'twins', '[]')) as moved (earlier text, later text)
  where twin.package_id = kept.id and twin.earlier = moved.earlier and twin.later = moved.later;
  perform private.restore_rows('private.parcels_kept_apart', saved -> 'kept_apart');
  for attached in select key, value from jsonb_each(saved -> 'attached') loop
    perform private.restore_rows(attached.key::regclass, attached.value);
  end loop;

  -- The kept parcel's name and alerts go back to what they were, unless the owner changed them since.
  merged_muted := (saved #>> '{kept,notifications_muted}')::boolean or absorbed.notifications_muted;
  merged_email_muted := (saved #>> '{kept,email_muted}')::boolean or absorbed.email_muted;
  update public.packages set
    label = case when btrim(saved #>> '{kept,label}') = '' and label = absorbed.label then saved #>> '{kept,label}' else label end,
    created_at = (saved #>> '{kept,created_at}')::timestamptz,
    notifications_muted = case when notifications_muted = merged_muted
      then (saved #>> '{kept,notifications_muted}')::boolean else notifications_muted end,
    email_muted = case when email_muted = merged_email_muted
      then (saved #>> '{kept,email_muted}')::boolean else email_muted end,
    tracking_generation = gen_random_uuid(),
    carrier_data = carrier_data - array['merged_package_id', 'merged_tracking_number', 'merged_tracking_url',
      'merged_label', 'merged_at', 'merged_reason', 'merged_dismissed_at']
  where id = kept.id;
  insert into private.parcels_kept_apart (first_id, second_id)
  values (least(kept.id, absorbed.id), greatest(kept.id, absorbed.id))
  on conflict do nothing;
  delete from private.package_merges where kept_id = kept.id;
  return absorbed.id;
end;
$$;

-- Writes `same_parcel_as` on each of the account's open parcels whose scans match another's under the same carrier,
-- and takes it off the others: every scan the same wording at the same minute, or all of one's among the other's, at
-- least three. Never for a parcel whose carrier lists several boxes or answers for its box number alone, nor for two
-- that each name their box (then the carrier tells), nor for a linked journey or a parcel that holds a merge.
create function private.refresh_same_parcel_suggestions(p_user_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  with candidates as (
    select p.id, p.created_at, p.carrier, private.same_parcel_box(p.carrier_data) as box,
      upper(regexp_replace(p.tracking_number, '\s', '', 'g')) as number,
      p.carrier_data ?| array['shipment_number', 'piece_numbers'] as has_facts
    from public.packages p
    where p.user_id = p_user_id and p.archived_at is null and not p.one_off
      and not coalesce(p.carrier_data, '{}'::jsonb) ?| array['merged_package_id', 'original_package_id']
  ), scans as (
    select distinct e.package_id, date_trunc('minute', e.occurred_at) as at_minute, e.description
    from public.tracking_events e
    join candidates on candidates.id = e.package_id
    where e.provider_event_id not like 'app:%' and btrim(coalesce(e.description, '')) <> ''
  ), counts as (
    select package_id, count(*) as n from scans group by package_id
  ), shared as (
    select one.package_id as one_id, other.package_id as other_id, count(*) as n
    from scans one
    join scans other on other.at_minute = one.at_minute and other.description = one.description
      and other.package_id > one.package_id
    group by one.package_id, other.package_id
  ), pairs as (
    select shared.one_id, shared.other_id, shared.n
    from shared
    join counts one_count on one_count.package_id = shared.one_id
    join counts other_count on other_count.package_id = shared.other_id
    join candidates one on one.id = shared.one_id
    join candidates other on other.id = shared.other_id
    where shared.n >= 3 and shared.n = least(one_count.n, other_count.n)
      and one.carrier = other.carrier
      and (not one.has_facts or one.number = one.box[1]) and (not other.has_facts or other.number = other.box[1])
      and (one.box is null or other.box is null)
      and not private.parcels_are_kept_apart(shared.one_id, shared.other_id)
  ), ends as (
    select one_id as id, other_id as other, n from pairs
    union all
    select other_id, one_id, n from pairs
  ), wanted as (
    select distinct on (ends.id) ends.id, ends.other
    from ends
    join candidates on candidates.id = ends.other
    order by ends.id, ends.n desc, candidates.created_at, candidates.id
  ), parcels as (
    select p.id, wanted.other
    from public.packages p
    left join wanted on wanted.id = p.id
    where p.user_id = p_user_id
  )
  update public.packages p set carrier_data = case
      when parcels.other is null then p.carrier_data - 'same_parcel_as'
      else p.carrier_data || jsonb_build_object('same_parcel_as', parcels.other) end
  from parcels
  where p.id = parcels.id and (p.carrier_data ->> 'same_parcel_as') is distinct from parcels.other::text;
end;
$$;

-- After a check stored news: merges the account's parcels the carrier ties to one box, refreshes the suggestions,
-- and says how many it merged.
create function public.merge_same_parcels(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  pair record;
  merged integer := 0;
begin
  if p_user_id is null then
    return 0;
  end if;
  for pair in
    with candidates as (
      select p.id, p.created_at, p.carrier, upper(regexp_replace(p.tracking_number, '\s', '', 'g')) as number,
        private.same_parcel_box(p.carrier_data) as box,
        p.carrier_data ?| array['shipment_number', 'piece_numbers'] as has_facts,
        p.carrier_data ? 'original_package_id' as linked
      from public.packages p
      where p.user_id = p_user_id and p.archived_at is null and not p.one_off
        and not coalesce(p.carrier_data, '{}'::jsonb) ? 'merged_package_id'
    )
    select
      case when other.linked or (not one.linked and (other.created_at, other.id) < (one.created_at, one.id))
        then other.id else one.id end as kept_id,
      case when other.linked or (not one.linked and (other.created_at, other.id) < (one.created_at, one.id))
        then one.id else other.id end as absorbed_id
    from candidates one
    join candidates other on other.carrier = one.carrier and other.id > one.id
    where not (one.linked and other.linked)
      and ((one.box is not null and other.box is not null and one.box = other.box)
        or (one.number = one.box[1] and not other.has_facts and other.number = one.box[2])
        or (other.number = other.box[1] and not one.has_facts and one.number = other.box[2]))
      and not private.parcels_are_kept_apart(one.id, other.id)
    order by least(one.created_at, other.created_at), greatest(one.created_at, other.created_at)
  loop
    if private.merge_same_parcel(pair.kept_id, pair.absorbed_id, 'carrier') then
      merged := merged + 1;
    end if;
  end loop;
  perform private.refresh_same_parcel_suggestions(p_user_id);
  return merged;
end;
$$;

-- The owner merges the parcel its card suggests: the one with more scans keeps tracking, with as many the first added.
-- Gives the kept parcel's id; null when the parcel is not the caller's or the scans no longer match.
create function public.merge_suggested_parcel(p_package_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  mine public.packages;
  other public.packages;
  mine_scans integer;
  other_scans integer;
  kept_id uuid;
begin
  if actor_id is null then
    raise exception 'A sign-in is required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.packages where id = p_package_id and user_id = actor_id) then
    return null;
  end if;
  perform private.refresh_same_parcel_suggestions(actor_id);
  select * into mine from public.packages where id = p_package_id;
  select * into other from public.packages
  where id = (mine.carrier_data ->> 'same_parcel_as')::uuid and user_id = actor_id;
  if other.id is null then
    return null;
  end if;
  select count(distinct (date_trunc('minute', occurred_at), description)) into mine_scans
  from public.tracking_events where package_id = mine.id and provider_event_id not like 'app:%';
  select count(distinct (date_trunc('minute', occurred_at), description)) into other_scans
  from public.tracking_events where package_id = other.id and provider_event_id not like 'app:%';
  kept_id := case when other_scans > mine_scans
      or (other_scans = mine_scans and (other.created_at, other.id) < (mine.created_at, mine.id))
    then other.id else mine.id end;
  if not private.merge_same_parcel(kept_id, case when kept_id = mine.id then other.id else mine.id end, 'scans') then
    return null;
  end if;
  perform private.refresh_same_parcel_suggestions(actor_id);
  return kept_id;
end;
$$;

-- The owner keeps both parcels its card suggests merging: neither is suggested with the other again.
create function public.keep_parcels_apart(p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
  other_id uuid;
begin
  if actor_id is null then
    raise exception 'A sign-in is required' using errcode = '42501';
  end if;
  select (carrier_data ->> 'same_parcel_as')::uuid into other_id
  from public.packages where id = p_package_id and user_id = actor_id;
  if other_id is null or not exists (select 1 from public.packages where id = other_id and user_id = actor_id) then
    return false;
  end if;
  insert into private.parcels_kept_apart (first_id, second_id)
  values (least(p_package_id, other_id), greatest(p_package_id, other_id))
  on conflict do nothing;
  perform private.refresh_same_parcel_suggestions(actor_id);
  return true;
end;
$$;

-- The owner undoes a merge: gives the id of the parcel put back, null when the parcel is not the caller's or holds no
-- merge.
create function public.undo_parcel_merge(p_package_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null then
    raise exception 'A sign-in is required' using errcode = '42501';
  end if;
  if not exists (select 1 from public.packages where id = p_package_id and user_id = actor_id) then
    return null;
  end if;
  return private.undo_same_parcel_merge(p_package_id);
end;
$$;

-- The owner closes the "Merged with" line; the card keeps serving both numbers.
create function public.dismiss_parcel_merge(p_package_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_id uuid := auth.uid();
begin
  if actor_id is null then
    raise exception 'A sign-in is required' using errcode = '42501';
  end if;
  -- A check that read the parcel before gives way, rather than write its carrier data back without this.
  update public.packages
  set carrier_data = carrier_data || jsonb_build_object('merged_dismissed_at',
    to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')), sync_revision = sync_revision + 1
  where id = p_package_id and user_id = actor_id and carrier_data ? 'merged_package_id';
  return found;
end;
$$;

-- The parcel of the account that each number names, as in 20261124140000_twin_numbers.sql, and now the number of a
-- parcel merged into it as the same parcel too, so an email naming it does not add it again.
create or replace function public.account_tracking_numbers(p_user_id uuid, p_numbers text[])
returns table (tracking_number text, package_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  with asked as (
    select distinct number from unnest(p_numbers) as number where number is not null and number <> ''
  ),
  found as (
    select asked.number, parcel.id, parcel.archived_at, parcel.created_at,
      case
        when parcel.tracking_number = asked.number then 1
        when asked.number in (parcel.carrier_data->>'original_tracking_number', parcel.carrier_data->>'merged_tracking_number') then 2
        else 3
      end as rank
    from asked
    join public.packages parcel on parcel.user_id = p_user_id
      and asked.number in (parcel.tracking_number, parcel.carrier_data->>'original_tracking_number',
        parcel.carrier_data->>'merged_tracking_number', parcel.carrier_data->>'active_tracking_number',
        parcel.carrier_data->>'delivery_tracking_number')
    union all
    select asked.number, parcel.id, parcel.archived_at, parcel.created_at, 4
    from asked
    join public.package_twin_numbers twin on twin.user_id = p_user_id and asked.number in (twin.earlier, twin.later)
    join public.packages parcel on parcel.id = twin.package_id and parcel.user_id = p_user_id
  )
  select distinct on (found.number) found.number, found.id
  from found
  order by found.number, found.rank, found.archived_at is not null, found.created_at desc, found.id;
$$;
revoke all on function public.account_tracking_numbers(uuid, text[]) from public, anon, authenticated;
grant execute on function public.account_tracking_numbers(uuid, text[]) to service_role;

revoke all on function private.same_parcel_box(jsonb) from public, anon, authenticated;
revoke all on function private.parcels_are_kept_apart(uuid, uuid) from public, anon, authenticated;
revoke all on function private.restore_rows(regclass, jsonb) from public, anon, authenticated;
revoke all on function private.merge_same_parcel(uuid, uuid, text) from public, anon, authenticated;
revoke all on function private.undo_same_parcel_merge(uuid) from public, anon, authenticated;
revoke all on function private.refresh_same_parcel_suggestions(uuid) from public, anon, authenticated;
revoke all on function public.merge_same_parcels(uuid) from public, anon, authenticated;
grant execute on function public.merge_same_parcels(uuid) to service_role;
revoke all on function public.merge_suggested_parcel(uuid) from public, anon;
grant execute on function public.merge_suggested_parcel(uuid) to authenticated;
revoke all on function public.keep_parcels_apart(uuid) from public, anon;
grant execute on function public.keep_parcels_apart(uuid) to authenticated;
revoke all on function public.undo_parcel_merge(uuid) from public, anon;
grant execute on function public.undo_parcel_merge(uuid) to authenticated;
revoke all on function public.dismiss_parcel_merge(uuid) from public, anon;
grant execute on function public.dismiss_parcel_merge(uuid) to authenticated;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261202191000_same_parcel_merges') on conflict do nothing;
