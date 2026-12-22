-- Lookups whose link met a scraper release's re-check already queued, for the hourly review's lists of followed parcels
-- not checked (ops/review/signals.sql, read by scripts/test-migrations.sh), against the current time as they read it.
\set ON_ERROR_STOP on
begin;
set local role service_role;
do $$
declare
  key constant text := repeat('e', 64);
  lookup record;
  link text;
begin
  for lookup in select * from (values
    -- Left the schedule, then opened a minute ago: the opening moved up the re-check queued three hours ago, which is coming.
    ('EXAMPLEOPENED01', interval '3 days', interval '1 minute', -5),
    -- Its re-check still waits two hours after the opening moved it up: listed.
    ('EXAMPLEOPENED02', interval '3 days', interval '2 hours', -5),
    -- Nothing moved its re-check up, which waits behind every other job: listed.
    ('EXAMPLEOPENED03', interval '3 days', interval '5 minutes', -30),
    -- The first and the third again, last checked ten hours ago, for the list of 8 h to 24 h.
    ('EXAMPLEOPENED04', interval '10 hours', interval '1 minute', -5),
    ('EXAMPLEOPENED05', interval '10 hours', interval '5 minutes', -30)
  ) as rows(tracked, checked, opened, priority) loop
    link := public.create_one_off_parcel(lookup.tracked, 'mrw', null, null, key) -> 'link' ->> 'id';
    update public.parcel_links set last_opened_at = now() - lookup.opened where id = link;
    update public.packages set current_stage = 'in_transit', sync_status = 'ok', last_synced_at = now() - lookup.checked
    where tracking_number = lookup.tracked;
    insert into public.sync_jobs (package_id, kind, dedupe_key, priority, reason, requested_at)
    select id, 'package', 'package:' || id, lookup.priority, 'release', now() - interval '3 hours'
    from public.packages where tracking_number = lookup.tracked;
  end loop;
end;
$$;
reset role;
-- The stage set above is the fixture's, not a hand fix reopening the lookups.
delete from private.hand_stage_changes as hand using public.packages as package
where hand.package_id = package.id and package.tracking_number like 'EXAMPLEOPENED0_';
commit;
