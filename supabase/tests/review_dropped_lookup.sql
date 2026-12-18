-- Followed lookups for the hourly review's "Followed lookups not checked for 8 h to 24 h" section
-- (ops/review/signals.sql, read by scripts/test-migrations.sh), against the current time as that section reads it.
\set ON_ERROR_STOP on
begin;
set local role service_role;
do $$
declare
  key constant text := repeat('d', 64);
  dropped_link text := public.create_one_off_parcel('EXAMPLEDROPPED01', 'seur', null, null, key) -> 'link' ->> 'id';
  recent_link text := public.create_one_off_parcel('EXAMPLEDROPPED02', 'seur', null, null, key) -> 'link' ->> 'id';
begin
  -- Opened nine hours ago: both are followed.
  update public.parcel_links set last_opened_at = now() - interval '9 hours' where id in (dropped_link, recent_link);
  -- SEUR answered for both numbers, then said at their last check, ten hours ago, that it holds no such parcel, nothing
  -- else answering either. The first's newest scan is ten days old: SEUR dropped it, the schedule asks it daily, and it
  -- is left out. The second's is three days old: SEUR still fails its refresh, which comes every two hours, so it is
  -- listed.
  update public.packages set current_stage = 'in_transit', sync_status = 'error', last_synced_at = now() - interval '10 hours',
    carrier_data = jsonb_build_object('routing', jsonb_build_object(
      'confirmed_carrier', 'seur',
      'failures', jsonb_build_object('seur', jsonb_build_object('kind', 'no_history', 'count', 12)),
      'last_event_at', to_jsonb(now() - case when tracking_number = 'EXAMPLEDROPPED01' then interval '10 days'
        else interval '3 days' end)))
  where tracking_number in ('EXAMPLEDROPPED01', 'EXAMPLEDROPPED02');
end;
$$;
reset role;
-- The stage set above is the fixture's, not a hand fix reopening the lookups.
delete from private.hand_stage_changes as hand using public.packages as package
where hand.package_id = package.id and package.tracking_number in ('EXAMPLEDROPPED01', 'EXAMPLEDROPPED02');
commit;
