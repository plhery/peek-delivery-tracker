\set ON_ERROR_STOP on
begin;

do $$
declare first jsonb; second jsonb; token uuid; old_token uuid;
begin
  if has_table_privilege('authenticated', 'public.tracking_provider_health', 'select')
    or has_function_privilege('anon', 'public.acquire_tracking_provider(text)', 'execute')
    or has_function_privilege('authenticated', 'public.finish_tracking_provider(text,uuid,text,bigint,integer)', 'execute') then
    raise exception 'Provider health is not service-only';
  end if;
  first := public.acquire_tracking_provider('17TRACK');
  token := (first->>'token')::uuid;
  if token is null then raise exception 'First request not admitted'; end if;
  second := public.acquire_tracking_provider('17TRACK');
  if second->>'token' is not null then raise exception 'Concurrent request admitted'; end if;
  if (second->>'held')::boolean is not true then raise exception 'Another check''s lease read as a rest'; end if;
  perform public.finish_tracking_provider('17TRACK', token, 'rate_limited', 7200000, 400);
  if (select next_allowed_at from public.tracking_provider_health where provider = '17TRACK') < now() + interval '2 hours' then
    raise exception 'Retry-After not respected';
  end if;
  second := public.acquire_tracking_provider('17TRACK');
  if second->>'token' is not null then raise exception 'Cooldown bypassed'; end if;
  if (second->>'held')::boolean then raise exception 'A rate limit read as held by another check'; end if;
  old_token := token;
  update public.tracking_provider_health set next_allowed_at = now() - interval '1 second' where provider = '17TRACK';
  token := (public.acquire_tracking_provider('17TRACK')->>'token')::uuid;
  perform public.finish_tracking_provider('17TRACK', old_token, null, 0, 1);
  if (select lease_token from public.tracking_provider_health where provider = '17TRACK') <> token then raise exception 'Stale worker released new lease'; end if;
  perform public.finish_tracking_provider('17TRACK', token, null, 0, 200);
  if not exists (select 1 from public.tracking_provider_health where provider = '17TRACK' and failures = 0 and successes = 1 and last_success_at is not null) then raise exception 'Recovery not recorded'; end if;
  second := public.acquire_tracking_provider('17TRACK');
  if second->>'token' is not null or (second->>'held')::boolean is not true then raise exception 'Spacing after an answer not held'; end if;
  token := (public.acquire_tracking_provider('Ship24')->>'token')::uuid;
  perform public.finish_tracking_provider('Ship24', token, 'not_found', 86400000, 200);
  if (select next_allowed_at from public.tracking_provider_health where provider = 'Ship24') > now() + interval '10 seconds' then raise exception 'Parcel not-found disabled whole provider'; end if;
  if (public.acquire_tracking_provider('Ship24')->>'held')::boolean is not true then raise exception 'Spacing after no history read as a rest'; end if;
  update public.tracking_provider_health set next_allowed_at = now() - interval '1 second' where provider = 'Ship24';
  token := (public.acquire_tracking_provider('Ship24')->>'token')::uuid;
  perform public.finish_tracking_provider('Ship24', token, 'transport', 0, 200);
  second := public.acquire_tracking_provider('Ship24');
  if second->>'token' is not null or (second->>'held')::boolean then raise exception 'A failure''s backoff read as held'; end if;
  -- A provider back from an outage: a lookup that ends without its answer keeps the count, a not-found ends it.
  update public.tracking_provider_health set failures = 20, next_allowed_at = now() - interval '1 second' where provider = 'Ship24';
  token := (public.acquire_tracking_provider('Ship24')->>'token')::uuid;
  perform public.finish_tracking_provider('Ship24', token, 'unanswered', 0, 200);
  if (select failures from public.tracking_provider_health where provider = 'Ship24') <> 20 then raise exception 'A lookup without an answer ended the failures'; end if;
  if (select next_allowed_at from public.tracking_provider_health where provider = 'Ship24') > now() + interval '10 seconds' then raise exception 'A lookup without an answer rested the provider'; end if;
  if (public.acquire_tracking_provider('Ship24')->>'held')::boolean is not true then raise exception 'Spacing after a lookup without an answer read as a rest'; end if;
  update public.tracking_provider_health set next_allowed_at = now() - interval '1 second' where provider = 'Ship24';
  token := (public.acquire_tracking_provider('Ship24')->>'token')::uuid;
  perform public.finish_tracking_provider('Ship24', token, 'not_found', 0, 200);
  if (select failures from public.tracking_provider_health where provider = 'Ship24') <> 0 then raise exception 'A not-found answer kept the failures'; end if;
  update public.tracking_provider_health set next_allowed_at = now() - interval '1 second' where provider = 'Ship24';
  token := (public.acquire_tracking_provider('Ship24')->>'token')::uuid;
  perform public.finish_tracking_provider('Ship24', token, 'transport', 0, 30000);
  if (select next_allowed_at from public.tracking_provider_health where provider = 'Ship24') > now() + interval '2 minutes' then
    raise exception 'A slow lookup after a not-found rested the provider as after its outage';
  end if;
  token := (public.acquire_tracking_provider('UPU')->>'token')::uuid;
  if token is null then raise exception 'UPU request not admitted'; end if;
  if public.acquire_tracking_provider('UPU')->>'token' is not null then raise exception 'Concurrent UPU request admitted'; end if;
  perform public.finish_tracking_provider('UPU', token, 'not_found', 86400000, 25);
  if (select next_allowed_at from public.tracking_provider_health where provider = 'UPU') > now() + interval '10 seconds' then
    raise exception 'UPU empty lookup disabled the whole provider';
  end if;
end;
$$;

insert into public.packages(id, user_id, tracking_number, carrier, current_stage, sync_status, last_synced_at, carrier_data)
values ('96000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001',
  'ROUTING1234', 'ups', 'in_transit', 'ok', now(), '{"last_update":"2026-09-10T10:00:00Z"}');
insert into public.tracking_events(package_id, stage, description, occurred_at, provider_event_id)
values ('96000000-0000-0000-0000-000000000005', 'in_transit', 'Confirmed history', now(), 'confirmed:1');
do $$
declare old_generation uuid; parcel_id uuid := '96000000-0000-0000-0000-000000000005';
begin
  select tracking_generation into old_generation from public.packages where packages.id = parcel_id;
  perform set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
  perform public.change_owned_package_carrier(parcel_id, 'fedex');
  if not exists (select 1 from public.packages where packages.id = parcel_id and carrier = 'fedex'
    and current_stage = 'in_transit' and carrier_data->'routing'->>'confirmed_carrier' = 'ups'
    and carrier_data->'routing'->>'confirmed_number' = 'ROUTING1234'
    and tracking_generation <> old_generation and last_synced_at is null) then
    raise exception 'Carrier edit lost history/routing or did not invalidate worker';
  end if;
  if not exists (select 1 from public.tracking_events where package_id = parcel_id and provider_event_id = 'confirmed:1') then
    raise exception 'Carrier edit deleted confirmed history';
  end if;
  if public.apply_tracking_sync(parcel_id, old_generation, '{"current_stage":"delivered"}') then raise exception 'Old worker overwrote new selection'; end if;
end;
$$;

-- The postcode the parcel's own carrier asked for ends that carrier's wait, not the providers'.
insert into public.packages(id, user_id, tracking_number, carrier, current_stage, sync_status, carrier_data)
values ('96000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001',
  'ROUTING5678', 'dpd', 'pending', 'error', '{"routing":{"version":1,"configured_carrier":"dpd",
    "consecutive_failures":2,"probe_cursor":0,"discovery_cursor":0,"next_check_at":"2099-01-01T00:00:00Z",
    "direct_retry_at":"2099-01-01T00:00:00Z","failures":{
      "dpd":{"count":3,"kind":"input_required","user_error":"carrier:input_required","retry_at":"2099-01-01T00:00:00Z"},
      "Ship24":{"count":1,"kind":"not_found","retry_at":"2099-01-01T00:00:00Z"}}}}');
do $$
declare parcel_id uuid := '96000000-0000-0000-0000-000000000006';
begin
  perform set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
  perform public.change_owned_package_carrier(parcel_id, 'dpd');
  if not exists (select 1 from public.packages where packages.id = parcel_id
      and carrier_data#>>'{routing,failures,dpd,kind}' = 'input_required'
      and carrier_data#>>'{routing,next_check_at}' is not null) then
    raise exception 'Saving the same carrier details ended the carrier wait';
  end if;
  perform public.change_owned_package_carrier(parcel_id, 'dpd', null, '8000');
  if not exists (select 1 from public.packages where packages.id = parcel_id and dpd_postcode = '8000'
      and carrier_data#>'{routing,failures,dpd}' is null
      and carrier_data#>'{routing,direct_retry_at}' is null and carrier_data#>'{routing,next_check_at}' is null
      and carrier_data#>>'{routing,failures,Ship24,kind}' = 'not_found'
      and carrier_data#>>'{routing,consecutive_failures}' = '2') then
    raise exception 'A postcode for the parcel''s own carrier kept its wait or ended the providers''';
  end if;
end;
$$;
do $$
declare
  parcel_id uuid := '96000000-0000-0000-0000-000000000005';
  generation uuid;
  correction jsonb := '{"carrier":"ups","tracking_url":null,"dpd_postcode":null,"sync_status":"ok","carrier_data":{"auto_changed_from":"fedex","auto_changed_to":"ups","routing":{"confirmed_carrier":"ups","configured_carrier":"ups","confirmed_number":"ROUTING1234"}}}';
begin
  select tracking_generation into generation from public.packages where id = parcel_id;
  if not public.apply_tracking_sync(parcel_id, generation, '{"sync_status":"syncing"}') then raise exception 'Normal sync rejected'; end if;
  if (select tracking_generation from public.packages where id = parcel_id) <> generation then raise exception 'Normal sync renewed generation'; end if;
  begin
    perform public.apply_tracking_sync(parcel_id, generation, jsonb_set(correction, '{carrier_data,routing,confirmed_number}', '"WRONG"'));
    raise exception 'Unconfirmed correction accepted';
  exception when invalid_parameter_value then null;
  end;
  if not public.apply_tracking_sync(parcel_id, generation, correction,
    '[{"provider_event_id":"correction:1","stage":"in_transit","description":"Verified UPS history","occurred_at":"2026-09-10T11:00:00Z"}]') then raise exception 'Verified correction rejected'; end if;
  if not exists (select 1 from public.packages where id = parcel_id and carrier = 'ups'
    and tracking_generation <> generation and tracking_url is null and dpd_postcode is null
    and carrier_data->>'auto_changed_from' = 'fedex'
    and (carrier_data->>'auto_changed_at')::timestamptz = now()) then raise exception 'Correction not atomic or fenced'; end if;
  if not exists (select 1 from public.tracking_events where package_id = parcel_id and provider_event_id = 'correction:1') then raise exception 'Missing correction evidence'; end if;
  if public.apply_tracking_sync(parcel_id, generation, '{"sync_status":"error"}') then raise exception 'Old worker overwrote correction'; end if;
  perform public.change_owned_package_carrier(parcel_id, 'dhl');
  if exists (select 1 from public.packages where id = parcel_id and carrier_data ?| array['auto_changed_from','auto_changed_to','auto_changed_at']) then raise exception 'Manual edit retained notice'; end if;
  if not exists (select 1 from public.tracking_events where package_id = parcel_id and provider_event_id = 'correction:1') then raise exception 'Manual edit lost history'; end if;
  if has_function_privilege('authenticated','public.apply_tracking_sync(uuid,uuid,jsonb,jsonb,text[],text[],bigint,text[])','execute') then raise exception 'Correction callable by client'; end if;
end;
$$;
-- Public specification barcode: both creation and a carrier edit may omit the postcode.
do $$
declare parcel public.packages; changed boolean; bad text;
begin
  perform set_config('request.jwt.claim.sub', '10000000-0000-0000-0000-000000000001', true);
  if not public.is_valid_mondial_relay_barcode('12123999999999999999999987') then
    raise exception 'Published barcode checksum rejected';
  end if;
  foreach bad in array array['00000000000000000000000000', '12123456780101106623123454', '12123456780101006623123455'] loop
    if public.is_valid_mondial_relay_barcode(bad) then raise exception 'Invalid barcode accepted'; end if;
  end loop;
  parcel := test_support.add_parcel('12123999999999999999999987', 'Public example', 'mondial-relay');
  if parcel.dpd_postcode is not null or parcel.tracking_number <> '12123999999999999999999987' then
    raise exception 'Barcode identity or empty postcode changed';
  end if;
  changed := public.change_owned_package_carrier(parcel.id, 'unknown');
  if not changed then raise exception 'Carrier change rejected'; end if;
  changed := public.change_owned_package_carrier(parcel.id, 'mondial-relay');
  if not changed or not exists(select 1 from public.packages where id = parcel.id and carrier = 'mondial-relay' and dpd_postcode is null) then
    raise exception 'Barcode carrier edit requires postcode';
  end if;
  foreach bad in array array['99999971', '12123456780101006623123455'] loop
    begin
      perform test_support.add_parcel(bad, '', 'mondial-relay');
      raise exception 'Unverified barcode or short number created without postcode';
    exception when invalid_parameter_value then null;
    end;
    parcel := test_support.add_parcel(bad, '', 'unknown');
    begin
      perform public.change_owned_package_carrier(parcel.id, 'mondial-relay');
      raise exception 'Unverified barcode or short number switched without postcode';
    exception when invalid_parameter_value then null;
    end;
  end loop;
end;
$$;

-- A provider asked with an hourly limit gives half an hour of it at once, then a lookup each time one is refilled.
do $$
declare answer jsonb; other jsonb; spent integer := 0;
  free constant text := $sql$update public.tracking_provider_health set next_allowed_at = now() - interval '1 second' where provider = 'Postal Ninja'$sql$;
begin
  if has_function_privilege('anon', 'public.acquire_tracking_provider(text,integer,integer)', 'execute')
    or has_function_privilege('authenticated', 'public.acquire_tracking_provider(text,integer,integer)', 'execute')
    or has_function_privilege('authenticated', 'public.provider_coverage(integer)', 'execute') then
    raise exception 'Provider limit or coverage is not service-only';
  end if;
  loop
    answer := public.acquire_tracking_provider('Postal Ninja', 8);
    exit when answer->>'token' is null;
    spent := spent + 1;
    perform public.finish_tracking_provider('Postal Ninja', (answer->>'token')::uuid, null, 0, 1);
    execute free;
  end loop;
  if spent <> 4 or answer->>'limited' <> 'true' then raise exception 'A limit of 8 an hour admitted % lookups at once', spent; end if;
  -- The refusal says when the next lookup is refilled: 450 seconds for one of 8 an hour.
  if (answer->>'retry_at')::timestamptz not between now() + interval '449 seconds' and now() + interval '451 seconds' then
    raise exception 'A spent allowance names the wrong retry time: %', answer->>'retry_at';
  end if;
  update public.tracking_provider_health set allowance_at = now() - interval '451 seconds' where provider = 'Postal Ninja';
  answer := public.acquire_tracking_provider('Postal Ninja', 8);
  if answer->>'token' is null then raise exception 'A refilled lookup was refused'; end if;
  perform public.finish_tracking_provider('Postal Ninja', (answer->>'token')::uuid, null, 0, 1);
  execute free;
  -- A check nobody waits for leaves the reserve to those someone does.
  update public.tracking_provider_health set allowance = 2, allowance_at = now() where provider = 'Postal Ninja';
  answer := public.acquire_tracking_provider('Postal Ninja', 8, 2);
  if answer->>'token' is not null or answer->>'limited' <> 'true' then raise exception 'The reserve was spent by a check nobody waits for'; end if;
  answer := public.acquire_tracking_provider('Postal Ninja', 8, 1);
  if answer->>'token' is null then raise exception 'A lookup above the reserve was refused'; end if;
  perform public.finish_tracking_provider('Postal Ninja', (answer->>'token')::uuid, null, 0, 1);
  execute free;
  answer := public.acquire_tracking_provider('Postal Ninja', 8);
  if answer->>'token' is null then raise exception 'A waited lookup was refused the reserve'; end if;
  perform public.finish_tracking_provider('Postal Ninja', (answer->>'token')::uuid, null, 0, 1);
  execute free;
  if public.acquire_tracking_provider('Postal Ninja', 8) ->> 'limited' <> 'true' then raise exception 'An empty allowance admitted a lookup'; end if;
  -- A rest after a failure comes before the allowance, and is no `limited` refusal nor another check's lease.
  update public.tracking_provider_health set next_allowed_at = now() + interval '1 minute', last_failure_kind = 'transport' where provider = 'Postal Ninja';
  other := public.acquire_tracking_provider('Postal Ninja', 8);
  if other ? 'limited' or (other->>'held')::boolean is not false or (other->>'retry_at')::timestamptz < now() + interval '59 seconds' then
    raise exception 'A resting provider out of allowance answered %', other;
  end if;
  update public.tracking_provider_health set last_failure_kind = null where provider = 'Postal Ninja';
  execute free;
  -- The server running during the rollout states no limit: it is admitted, and the allowance stays as it was.
  answer := public.acquire_tracking_provider('Postal Ninja');
  if answer->>'token' is null or (select allowance from public.tracking_provider_health where provider = 'Postal Ninja') <> 0 then
    raise exception 'A request without a limit was held to the allowance';
  end if;
  other := public.acquire_tracking_provider('Postal Ninja', 8);
  if other ? 'limited' or (other->>'held')::boolean is not true then raise exception 'Another check''s lease was not reported as held'; end if;
  perform public.finish_tracking_provider('Postal Ninja', (answer->>'token')::uuid, null, 0, 1);
  begin
    perform public.acquire_tracking_provider('Postal Ninja', 0);
    raise exception 'A limit of no lookup was accepted';
  exception when raise_exception then
    if sqlerrm <> 'Invalid provider limit' then raise; end if;
  end;
  begin
    perform public.acquire_tracking_provider('Postal Ninja', 8, 4);
    raise exception 'A reserve of the whole allowance was accepted';
  exception when raise_exception then
    if sqlerrm <> 'Invalid provider limit' then raise; end if;
  end;
end;
$$;

-- What each provider had for a carrier's parcels: each parcel once, a miss only where another provider had history.
insert into public.tracking_provider_health(provider) values ('Postal Ninja'), ('Ship24'), ('UPU') on conflict do nothing;
insert into public.packages(id, user_id, tracking_number, carrier, current_stage, sync_status, carrier_data) values
  ('96000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', 'COVERAGE0001', 'purolator', 'in_transit', 'ok', '{}'),
  ('96000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000001', 'COVERAGE0002', 'purolator', 'in_transit', 'ok', '{}'),
  ('96000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000001', 'COVERAGE0003', 'purolator', 'in_transit', 'ok',
    '{"original_carrier":"purolator","active_tracking_carrier":"canada-post","active_tracking_number":"COVERAGELEG3"}'),
  ('96000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000001', 'COVERAGE0004', 'unknown', 'in_transit', 'ok', '{}'),
  ('96000000-0000-0000-0000-000000000015', '10000000-0000-0000-0000-000000000001', 'COVERAGE0005', 'purolator', 'in_transit', 'ok', '{}');
insert into public.tracking_sync_attempts (package_id, trigger, configured_carrier, outcome, current_step, started_at, completed_at, lookups) values
  -- Ship24 had nothing for a parcel Postal Ninja knew, at two checks: one parcel each.
  ('96000000-0000-0000-0000-000000000011', 'scheduled', 'purolator', 'updated', 'complete', now() - interval '2 days', now(), '{"purolator":"error","Ship24":"no_history","Postal Ninja":"success"}'),
  ('96000000-0000-0000-0000-000000000011', 'scheduled', 'purolator', 'unchanged', 'complete', now() - interval '1 day', now(), '{"purolator":"error","Ship24":"not_found","Postal Ninja":"success"}'),
  -- Only the carrier answered: no provider had the parcel, which says nothing of either.
  ('96000000-0000-0000-0000-000000000012', 'scheduled', 'purolator', 'unchanged', 'complete', now() - interval '2 days', now(), '{"purolator":"success","Ship24":"no_history","Postal Ninja":"not_found"}'),
  -- Only UPU's postal feed had the parcel: no aggregator missed it.
  ('96000000-0000-0000-0000-000000000015', 'scheduled', 'purolator', 'updated', 'complete', now() - interval '1 day', now(), '{"Ship24":"no_history","Postal Ninja":"not_found","UPU":"success"}'),
  -- A provider that failed did not miss the parcel.
  ('96000000-0000-0000-0000-000000000012', 'scheduled', 'purolator', 'updated', 'complete', now() - interval '1 day', now(), '{"Ship24":"success","Postal Ninja":"error"}'),
  -- Before the period, under a delivery leg's number, and filed under no carrier.
  ('96000000-0000-0000-0000-000000000012', 'scheduled', 'purolator', 'updated', 'complete', now() - interval '9 days', now() - interval '9 days', '{"Ship24":"no_history","Postal Ninja":"success"}'),
  ('96000000-0000-0000-0000-000000000013', 'scheduled', 'purolator', 'updated', 'complete', now() - interval '1 day', now(), '{"Ship24":"success","Postal Ninja":"no_history"}'),
  ('96000000-0000-0000-0000-000000000014', 'scheduled', 'unknown', 'updated', 'complete', now() - interval '1 day', now(), '{"Ship24":"success","Postal Ninja":"no_history"}');
do $$
declare counted jsonb := public.provider_coverage(7);
begin
  if counted -> 'purolator' is distinct from '{"Postal Ninja":{"history":1,"missed":0},"Ship24":{"history":1,"missed":1},"UPU":{"history":1,"missed":0}}'::jsonb then
    raise exception 'Provider coverage miscounted: %', counted -> 'purolator';
  end if;
  if counted ? 'unknown' then raise exception 'Parcels filed under no carrier were counted'; end if;
end;
$$;

-- The coverage and the provider request counts find the checks that asked a provider through an index of the checks
-- with a capital letter in a lookup's name: a provider named without one would go uncounted.
do $$
declare names text[];
begin
  select array_agg(listed[1]) into names
  from pg_constraint as check_constraint,
    regexp_matches(pg_get_constraintdef(check_constraint.oid), '''([^'']+)''', 'g') as listed
  where check_constraint.conrelid = 'public.tracking_provider_health'::regclass
    and check_constraint.conname = 'tracking_provider_health_provider_check';
  if names is null or exists (select 1 from unnest(names) as name where name !~ '[A-Z]') then
    raise exception 'A provider without a capital letter would be missed by the provider checks'' index: %', names;
  end if;
end;
$$;
rollback;
