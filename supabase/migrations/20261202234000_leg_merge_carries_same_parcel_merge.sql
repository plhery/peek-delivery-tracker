-- Linking a parcel's two legs deleted a same-parcel merge the earlier leg held, with its Undo, and the merged number
-- stopped naming the parcel. The merge now goes on with the linked parcel. When the delivery leg holds a merge of its
-- own, the earlier leg's is undone first and its parcel comes back as it was. Undo after the link keeps what the link
-- brought: the earlier start, either leg's muting and the delivery leg's email notes. The function reads the private
-- merges, so it runs as its owner; only the server calls it. link_package_tracking is otherwise copied from
-- 20261202225000_leg_merge_keeps_live_activities_and_twins.sql.
create or replace function public.link_package_tracking(p_original_id uuid, p_delivery_id uuid)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  original public.packages;
  delivery public.packages;
  combined_label text;
  carries boolean := false;
  carried jsonb := '{}'::jsonb;
  other public.packages;
  notes_stay boolean;
begin
  if p_original_id = p_delivery_id then
    raise exception 'Choose two different parcels' using errcode = '22023';
  end if;
  perform id from public.sync_jobs where package_id in (p_original_id, p_delivery_id) order by id for update;
  perform id from public.packages where id in (p_original_id, p_delivery_id) order by id for update;
  select * into original from public.packages where id = p_original_id;
  select * into delivery from public.packages where id = p_delivery_id;
  if original.id is null and delivery.carrier_data->>'original_package_id' = p_original_id::text then
    return p_delivery_id; -- Safe retry after a completed link.
  end if;
  if original.id is null or delivery.id is null then
    raise exception 'Parcel not found' using errcode = '22023';
  end if;
  if original.user_id is distinct from delivery.user_id or original.user_id is null then
    raise exception 'Parcels must belong to the same account' using errcode = '22023';
  end if;
  if original.carrier_data ? 'original_package_id'
    or (original.carrier_data ? 'original_carrier' and original.carrier_data->>'original_carrier' <> original.carrier)
    or delivery.carrier_data ? 'original_carrier' then
    raise exception 'Parcel already has linked tracking' using errcode = '22023';
  end if;
  -- A same-parcel merge the earlier leg holds goes on with the linked parcel. The delivery leg can hold only one: when
  -- it holds its own, the earlier leg's is undone first, unless its parcel was added again since.
  if exists (select 1 from private.package_merges where kept_id = p_original_id) then
    if exists (select 1 from private.package_merges where kept_id = p_delivery_id) then
      begin
        perform private.undo_same_parcel_merge(p_original_id);
      exception when unique_violation then
        null;
      end;
      select * into original from public.packages where id = p_original_id;
    else
      carries := true;
      carried := (select coalesce(jsonb_object_agg(entry.key, entry.value), '{}'::jsonb)
        from jsonb_each(original.carrier_data) as entry
        where entry.key in ('merged_package_id', 'merged_tracking_number', 'merged_tracking_url', 'merged_label',
          'merged_at', 'merged_reason', 'merged_dismissed_at'));
    end if;
  end if;
  combined_label := concat_ws(' / ', nullif(btrim(original.label), ''), nullif(btrim(delivery.label), ''));
  if char_length(combined_label) > 80 then
    raise exception 'Combined parcel name exceeds 80 characters' using errcode = '22023';
  end if;

  -- Keep the delivery carrier's copy of an event if both trackers supplied it, with
  -- the receipts of either copy, so no channel announces the scan a second time.
  insert into public.push_deliveries (subscription_id, event_id, sent_at)
  select receipt.subscription_id, later.id, receipt.sent_at
  from public.tracking_events earlier
  join public.tracking_events later on later.package_id = p_delivery_id
    and later.provider_event_id = earlier.provider_event_id
  join public.push_deliveries receipt on receipt.event_id = earlier.id
  where earlier.package_id = p_original_id
  on conflict (subscription_id, event_id) do nothing;
  insert into public.native_push_deliveries (device_id, event_id, sent_at)
  select receipt.device_id, later.id, receipt.sent_at
  from public.tracking_events earlier
  join public.tracking_events later on later.package_id = p_delivery_id
    and later.provider_event_id = earlier.provider_event_id
  join public.native_push_deliveries receipt on receipt.event_id = earlier.id
  where earlier.package_id = p_original_id
  on conflict (device_id, event_id) do nothing;
  insert into public.parcel_link_alert_deliveries (alert_id, event_id, sent_at)
  select receipt.alert_id, later.id, receipt.sent_at
  from public.tracking_events earlier
  join public.tracking_events later on later.package_id = p_delivery_id
    and later.provider_event_id = earlier.provider_event_id
  join public.parcel_link_alert_deliveries receipt on receipt.event_id = earlier.id
  where earlier.package_id = p_original_id
  on conflict (alert_id, event_id) do nothing;
  delete from public.tracking_events earlier
  using public.tracking_events later
  where earlier.package_id = p_original_id and later.package_id = p_delivery_id
    and earlier.provider_event_id = later.provider_event_id;
  update public.tracking_events set package_id = p_delivery_id where package_id = p_original_id;

  update public.packages set
    label = combined_label,
    created_at = least(original.created_at, delivery.created_at),
    notifications_muted = original.notifications_muted or delivery.notifications_muted,
    email_muted = original.email_muted or delivery.email_muted,
    tracking_generation = gen_random_uuid(),
    carrier_data = coalesce(delivery.carrier_data, '{}'::jsonb) || carried || jsonb_strip_nulls(jsonb_build_object(
      'original_package_id', original.id,
      'original_carrier', original.carrier,
      'original_tracking_number', original.tracking_number,
      'original_tracking_url', original.tracking_url,
      'active_tracking_carrier', delivery.carrier,
      'active_tracking_number', delivery.tracking_number,
      'sender_name', coalesce(original.carrier_data->>'sender_name', delivery.carrier_data->>'sender_name')
    ))
  where id = p_delivery_id;
  update public.sync_jobs set package_id = p_delivery_id where package_id = p_original_id;
  update public.tracking_sync_attempts set package_id = p_delivery_id where package_id = p_original_id;
  update public.delivery_emails set package_id = p_delivery_id
  where package_id = p_original_id
    and not exists (select 1 from public.delivery_emails where package_id = p_delivery_id);
  delete from public.parcel_link_alerts as alert
  using public.parcel_links as stopping
  where alert.link_id = stopping.id
    and stopping.package_id = p_original_id and stopping.created_by is not null and stopping.shared
    and exists (
      select 1 from public.parcel_links as kept
      where kept.package_id = p_delivery_id and kept.created_by = stopping.created_by and kept.shared
    );
  update public.parcel_links as stopping set shared = false, stopped_at = now()
  where stopping.package_id = p_original_id and stopping.created_by is not null and stopping.shared
    and exists (
      select 1 from public.parcel_links as kept
      where kept.package_id = p_delivery_id and kept.created_by = stopping.created_by and kept.shared
    );
  update public.parcel_links set package_id = p_delivery_id where package_id = p_original_id;
  -- The owner's notes join, the original's first, and the files go with the parcel.
  insert into public.package_notes as kept (package_id, user_id, body)
  select p_delivery_id, note.user_id, note.body
  from public.package_notes as note
  where note.package_id = p_original_id
  on conflict (package_id) do update
    set body = case when kept.body = excluded.body then kept.body
      else regexp_replace(left(excluded.body || E'\n\n' || kept.body, 1000), '[[:space:]]+$', '') end,
      updated_at = now();
  update public.package_files set package_id = p_delivery_id where package_id = p_original_id;
  -- What the emails said goes along when the delivery leg has none of its own, or the owner removed neither.
  notes_stay := exists (select 1 from public.package_email_notes as kept where kept.package_id = p_delivery_id);
  update public.package_email_notes set package_id = p_delivery_id
  where package_id = p_original_id
    and not exists (select 1 from public.package_email_notes as kept where kept.package_id = p_delivery_id);
  -- A Live Activity on the earlier leg goes on with the linked parcel, with the scans it already showed, unless that
  -- device follows the delivery leg already; the numbers an email named with the earlier leg's stay the account's.
  update public.live_activity_update_tokens as token set package_id = p_delivery_id
  where token.package_id = p_original_id
    and not exists (select 1 from public.live_activity_update_tokens as own
      where own.package_id = p_delivery_id and own.device_id = token.device_id);
  update public.live_activity_event_deliveries set package_id = p_delivery_id where package_id = p_original_id;
  update public.package_twin_numbers as twin set package_id = p_delivery_id
  where twin.package_id = p_original_id
    and not exists (select 1 from public.package_twin_numbers as own
      where own.package_id = p_delivery_id and own.earlier = twin.earlier and own.later = twin.later);
  -- Undo of the merge the linked parcel holds puts back what the link brought: the earlier start, the other leg's muting,
  -- and the delivery leg's email notes, which the earlier leg's did not join.
  if carries then
    update private.package_merges set kept_id = p_delivery_id where kept_id = p_original_id;
    other := delivery;
  else
    other := original;
  end if;
  update private.package_merges set snapshot = jsonb_set(snapshot, '{kept}', coalesce(snapshot -> 'kept', '{}'::jsonb) || jsonb_build_object(
      'created_at', least((snapshot #>> '{kept,created_at}')::timestamptz, other.created_at),
      'notifications_muted', coalesce((snapshot #>> '{kept,notifications_muted}')::boolean, false) or other.notifications_muted,
      'email_muted', coalesce((snapshot #>> '{kept,email_muted}')::boolean, false) or other.email_muted))
    || case when carries and notes_stay then jsonb_build_object('email_note_moved', false) else '{}'::jsonb end
  where kept_id = p_delivery_id;
  delete from public.packages where id = p_original_id;
  return p_delivery_id;
end;
$$;

revoke all on function public.link_package_tracking(uuid, uuid) from public, anon, authenticated;
grant execute on function public.link_package_tracking(uuid, uuid) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261202234000_leg_merge_carries_same_parcel_merge') on conflict do nothing;
