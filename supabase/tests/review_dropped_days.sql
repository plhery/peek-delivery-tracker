-- Parcels whose expected day a check dropped just after midnight UTC on 1 January 2026, for the hourly review's
-- "Expected days dropped" section (ops/review/signals.sql, read by scripts/test-migrations.sh): the day each check found
-- was 31 December, and only the parcel's own clock says whether it had passed.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000001', 'review-dropped-days@example.test');

insert into public.packages (id, user_id, tracking_number, carrier, current_stage, expected_delivery_changed_at, carrier_data)
values
  -- Its newest scan states Paris's offset: 01:30 on 1 January there, the day had passed.
  ('19000000-0000-0000-0000-000000000101', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0101', 'la-poste', 'in_transit',
   '2026-01-01T00:30:00Z', '{"last_update": "2025-12-31T18:00:00+01:00"}'),
  -- Its newest scan is in Paris, where the day had passed, but its answer declares Los Angeles's zone: still on.
  ('19000000-0000-0000-0000-000000000107', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0107', 'la-poste', 'in_transit',
   '2026-01-01T00:30:00Z', '{"last_update": "2025-12-31T18:00:00+01:00", "timezone": "America/Los_Angeles"}'),
  -- Its answer declares Los Angeles's zone: 22:00 on 31 December there, the day was still on.
  ('19000000-0000-0000-0000-000000000102', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0102', 'la-poste', 'in_transit',
   '2026-01-01T06:00:00Z', '{"timezone": "America/Los_Angeles"}'),
  -- A "Z" states no clock: the declared zone, Paris, reads 07:00 on 1 January.
  ('19000000-0000-0000-0000-000000000103', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0103', 'la-poste', 'in_transit',
   '2026-01-01T06:00:00Z', '{"last_update": "2025-12-31T17:00:00Z", "timezone": "Europe/Paris"}'),
  -- No clock of its own: passed on some clocks only.
  ('19000000-0000-0000-0000-000000000104', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0104', 'la-poste', 'in_transit',
   '2026-01-01T06:00:00Z', '{}'),
  -- Still ahead on Los Angeles's clock, but the check stored a failed attempt: held.
  ('19000000-0000-0000-0000-000000000105', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0105', 'la-poste', 'in_transit',
   '2026-01-01T06:00:00Z', '{"timezone": "America/Los_Angeles"}'),
  -- The only DHL drop, passed on Berlin's clock (01:30 on 1 January): the section leaves DHL out.
  ('19000000-0000-0000-0000-000000000106', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0106', 'dhl', 'in_transit',
   '2026-01-01T00:30:00Z', '{"last_update": "2025-12-31T18:00:00+01:00"}'),
  -- No clock of its own either, but the check recorded the date it began on its carrier's clock: passed.
  ('19000000-0000-0000-0000-000000000108', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0108', 'la-poste', 'in_transit',
   '2026-01-01T00:30:00Z', '{"last_update": "2025-12-31T17:00:00Z"}'),
  -- Still ahead on Los Angeles's clock, but the check's answer withdrew the day: withdrawn.
  ('19000000-0000-0000-0000-000000000109', '19000000-0000-0000-0000-000000000001', 'EXAMPLEDROP0109', 'la-poste', 'in_transit',
   '2026-01-01T06:00:00Z', '{"timezone": "America/Los_Angeles"}');

insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, started_at, previous_expected_delivery,
  delivery_clock_date)
select id, 'scheduled', 'la-poste', expected_delivery_changed_at - interval '1 minute', '2025-12-31',
  case when id = '19000000-0000-0000-0000-000000000108' then date '2026-01-01' end
from public.packages where user_id = '19000000-0000-0000-0000-000000000001';

-- The withdrawal the dropping check of parcel 109 recorded, and a step without one on parcel 102's.
insert into public.tracking_sync_steps (attempt_id, sequence, step, status, details)
select a.id, 1, 'persist_package', 'succeeded',
  case when a.package_id = '19000000-0000-0000-0000-000000000109' then '{"expected_delivery_withdrawn": true}'::jsonb
    else '{"saved_stage": "in_transit"}'::jsonb end
from public.tracking_sync_attempts as a
where a.package_id in ('19000000-0000-0000-0000-000000000109', '19000000-0000-0000-0000-000000000102');

-- The failed attempt the last parcel's dropping check stored, and an older one stored before that check.
insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at, created_at)
values
  ('19000000-0000-0000-0000-000000000105', 'la-poste:missed', 'failed_attempt', 'Synthetic missed delivery',
   '2025-12-31T20:00:00Z', '2026-01-01T05:59:30Z'),
  ('19000000-0000-0000-0000-000000000102', 'la-poste:earlier-miss', 'failed_attempt', 'Synthetic missed delivery',
   '2025-12-30T20:00:00Z', '2025-12-30T21:00:00Z');

commit;
