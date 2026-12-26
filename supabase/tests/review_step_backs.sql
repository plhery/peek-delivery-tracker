-- Stage step-backs for the hourly review's "Stage step-backs" section (ops/review/signals.sql, read by
-- scripts/test-migrations.sh), in the 24 hours before 09:00 UTC on 1 January 2026.
\set ON_ERROR_STOP on
begin;

insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000002', 'review-step-backs@example.test');

insert into public.packages (id, user_id, tracking_number, carrier, current_stage)
values
  -- Delivered and checked again; a check the fence refused had loaded the stage from before the delivery.
  ('29000000-0000-0000-0000-000000000201', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0201', 'la-poste', 'delivered'),
  -- Delivered, then a check saved in transit: a step back.
  ('19000000-0000-0000-0000-000000000202', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0202', 'la-poste', 'in_transit');

insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, started_at, previous_stage, outcome, completed_at)
select package_id::uuid, 'scheduled', 'la-poste', started_at::timestamptz, previous_stage, outcome, started_at::timestamptz + interval '1 minute'
from (values
  ('29000000-0000-0000-0000-000000000201', '2025-12-31T10:00:00Z', 'in_transit', 'updated'),
  ('29000000-0000-0000-0000-000000000201', '2025-12-31T11:00:00Z', 'delivered', 'updated'),
  ('29000000-0000-0000-0000-000000000201', '2025-12-31T12:00:00Z', 'in_transit', 'superseded'),
  ('29000000-0000-0000-0000-000000000201', '2025-12-31T13:00:00Z', 'delivered', 'updated'),
  ('19000000-0000-0000-0000-000000000202', '2025-12-31T10:00:00Z', 'delivered', 'updated'),
  ('19000000-0000-0000-0000-000000000202', '2025-12-31T11:00:00Z', 'in_transit', 'updated')
) as checks (package_id, started_at, previous_stage, outcome);

-- A later leg added as a parcel of its own, then linked: the parcel merged into it brings its checks, filed under its
-- original carrier, which ran beside the later leg's until the link. Neither parcel stepped back.
insert into public.packages (id, user_id, tracking_number, carrier, current_stage, carrier_data)
values ('39000000-0000-0000-0000-000000000203', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0203', 'la-poste',
  'in_transit', '{"original_carrier": "colissimo", "original_package_id": "39000000-0000-0000-0000-000000000299"}');

insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, started_at, previous_stage, outcome, completed_at)
select '39000000-0000-0000-0000-000000000203', trigger, carrier, started_at::timestamptz, previous_stage, 'updated',
  started_at::timestamptz + interval '1 minute'
from (values
  ('scheduled', 'colissimo', '2025-12-31T10:00:00Z', 'in_transit'),
  ('added', 'la-poste', '2025-12-31T10:30:00Z', 'pending'),
  ('scheduled', 'colissimo', '2025-12-31T10:40:00Z', 'in_transit'),
  ('scheduled', 'la-poste', '2025-12-31T10:50:00Z', 'registered'),
  ('scheduled', 'colissimo', '2025-12-31T11:00:00Z', 'in_transit'),
  ('scheduled', 'la-poste', '2025-12-31T11:10:00Z', 'in_transit')
) as checks (trigger, carrier, started_at, previous_stage);

-- A later leg added first, then the earlier one added automatic and linked into it: the merged parcel's check
-- under no carrier asked the carrier it was found to be, so it is that leg's, and the later leg did not step back.
insert into public.packages (id, user_id, tracking_number, carrier, current_stage, carrier_data)
values ('39000000-0000-0000-0000-000000000207', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0207', 'la-poste',
  'in_transit', '{"original_carrier": "colissimo", "original_package_id": "39000000-0000-0000-0000-000000000297"}');

insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, started_at, previous_stage, outcome, completed_at, lookups)
select '39000000-0000-0000-0000-000000000207', trigger, carrier, started_at::timestamptz, previous_stage, 'updated',
  started_at::timestamptz + interval '1 minute', lookups::jsonb
from (values
  ('added', 'la-poste', '2025-12-31T10:00:00Z', 'pending', '{"la-poste": "success"}'),
  ('scheduled', 'la-poste', '2025-12-31T10:01:00Z', 'in_transit', '{"la-poste": "success"}'),
  ('added', 'unknown', '2025-12-31T10:02:00Z', 'pending', '{"la-poste": "success", "colissimo": "success"}'),
  ('scheduled', 'la-poste', '2025-12-31T10:20:00Z', 'in_transit', '{"la-poste": "success"}')
) as checks (trigger, carrier, started_at, previous_stage, lookups);

-- The earlier leg first, filed under its carrier, then the later one added automatic, whose first check asked that carrier
-- too: the check is the later leg's, and the earlier one did not step back.
insert into public.packages (id, user_id, tracking_number, carrier, current_stage, carrier_data)
values ('39000000-0000-0000-0000-000000000209', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0209', 'la-poste',
  'in_transit', '{"original_carrier": "colissimo", "original_package_id": "39000000-0000-0000-0000-000000000296"}');

insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, started_at, previous_stage, outcome, completed_at, lookups)
select '39000000-0000-0000-0000-000000000209', trigger, carrier, started_at::timestamptz, previous_stage, 'updated',
  started_at::timestamptz + interval '1 minute', lookups::jsonb
from (values
  ('scheduled', 'colissimo', '2025-12-31T10:00:00Z', 'in_transit', '{"la-poste": "success"}'),
  ('opened', 'colissimo', '2025-12-31T10:10:00Z', 'in_transit', '{"la-poste": "success"}'),
  ('added', 'unknown', '2025-12-31T10:11:00Z', 'pending', '{"colissimo": "not_found", "la-poste": "success"}'),
  ('scheduled', 'la-poste', '2025-12-31T10:30:00Z', 'in_transit', '{"la-poste": "success"}')
) as checks (trigger, carrier, started_at, previous_stage, lookups);

-- The same parcel added a second time, whose first check found it pending, then merged into the first (package_merges):
-- the merge moved that check to the kept parcel. Each parcel's checks are read apart, the moved one's last ending at
-- the stage its parcel had at the merge, and neither stepped back.
insert into public.packages (id, user_id, tracking_number, carrier, current_stage)
values ('39000000-0000-0000-0000-000000000208', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0208', 'la-poste',
  'in_transit');

insert into public.tracking_sync_attempts (id, package_id, trigger, configured_carrier, started_at, previous_stage, outcome,
  completed_at)
select id::uuid, '39000000-0000-0000-0000-000000000208', trigger, 'la-poste', started_at::timestamptz, previous_stage, outcome,
  started_at::timestamptz + interval '1 minute'
from (values
  ('39000000-0000-0000-0000-000000000281', 'scheduled', '2025-12-31T10:00:00Z', 'accepted', 'updated'),
  ('39000000-0000-0000-0000-000000000282', 'refresh', '2025-12-31T10:10:00Z', 'in_transit', 'unchanged'),
  ('39000000-0000-0000-0000-000000000283', 'added', '2025-12-31T10:11:00Z', 'pending', 'updated'),
  ('39000000-0000-0000-0000-000000000284', 'refresh', '2025-12-31T10:12:00Z', 'in_transit', 'unchanged')
) as checks (id, trigger, started_at, previous_stage, outcome);

insert into private.package_merges (kept_id, absorbed_id, user_id, reason, merged_at, snapshot)
values ('39000000-0000-0000-0000-000000000208', '39000000-0000-0000-0000-000000000298', '19000000-0000-0000-0000-000000000002',
  'scans', '2025-12-31T10:11:30Z',
  '{"parcel": {"current_stage": "in_transit"}, "attempts": ["39000000-0000-0000-0000-000000000283"]}');

-- A parcel handed over in place records its own carrier as the original: one leg, whose step back is listed.
insert into public.packages (id, user_id, tracking_number, carrier, current_stage, carrier_data)
values ('49000000-0000-0000-0000-000000000204', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0204', 'dhl',
  'accepted', '{"original_carrier": "dhl", "active_tracking_carrier": "dhl-express"}');

insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, started_at, previous_stage, outcome, completed_at)
select '49000000-0000-0000-0000-000000000204', 'scheduled', 'dhl', started_at::timestamptz, previous_stage, 'updated',
  started_at::timestamptz + interval '1 minute'
from (values ('2025-12-31T10:00:00Z', 'accepted'), ('2025-12-31T11:00:00Z', 'in_transit'),
  ('2025-12-31T12:00:00Z', 'delivered'), ('2025-12-31T13:00:00Z', 'returned'),
  ('2025-12-31T14:00:00Z', 'delivered')) as checks (started_at, previous_stage);

-- A scraper release's re-reading. Both parcels stepped back from in transit to accepted at their 11:00 checks, and
-- both hold a scan with the same wording, which the release before read as in transit by its wording alone; the
-- release whose first check read it by its map recorded the mapping at 10:30. The first parcel's scan was stored
-- before then, read as in transit, and now reads accepted: its step is left out. The second's was stored after the
-- mapping, so it never held the parcel in transit: its step stays listed.
insert into public.packages (id, user_id, tracking_number, carrier, current_stage)
values
  ('59000000-0000-0000-0000-000000000205', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0205', 'cj-packet', 'accepted'),
  ('69000000-0000-0000-0000-000000000206', '19000000-0000-0000-0000-000000000002', 'EXAMPLESTEP0206', 'cj-packet', 'accepted');

insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at, created_at)
values
  ('59000000-0000-0000-0000-000000000205', 'cj-packet:review-step-0205', 'accepted', ' Synthetic  Sorting scan ',
   '2025-12-31T08:00:00Z', '2025-12-31T09:30:00Z'),
  ('69000000-0000-0000-0000-000000000206', 'cj-packet:review-step-0206', 'accepted', 'Synthetic sorting scan',
   '2025-12-31T08:00:00Z', '2025-12-31T10:45:00Z');

insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, started_at, previous_stage, outcome, completed_at)
select package_id::uuid, 'scheduled', 'cj-packet', started_at::timestamptz, previous_stage, 'updated',
  started_at::timestamptz + interval '1 minute'
from (values ('2025-12-31T10:00:00Z', 'accepted'), ('2025-12-31T11:00:00Z', 'in_transit'), ('2025-12-31T12:00:00Z', 'accepted'))
  as checks (started_at, previous_stage)
cross join (values ('59000000-0000-0000-0000-000000000205'), ('69000000-0000-0000-0000-000000000206')) as parcels (package_id);

insert into public.tracking_status_observations (observation_key, carrier, description_normalized, stage_source, chosen_stage,
  first_seen, last_seen, resolution, reviewed_at, reviewed_version)
values (encode(sha256('review-step-backs re-read'), 'hex'), 'cj-packet', 'synthetic sorting scan', 'wording:language',
  'in_transit', '2025-12-31T09:30:00Z', '2025-12-31T10:00:00Z', 'mapped', '2025-12-31T10:30:00Z', 'universal-parcel-scraper@0.0.0-review');

commit;
