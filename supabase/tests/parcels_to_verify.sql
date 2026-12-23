\set ON_ERROR_STOP on
begin;

-- A parcel an email added from a doubtful code is marked to verify: a contradicting first answer deletes it, an
-- agreeing one clears the mark in its own write, and once the mark runs out a parcel nothing confirmed and its owner
-- never kept is archived.
do $$
declare
  owner constant uuid := '10000000-0000-0000-0000-000000000001';
  marked public.packages;
  kept public.packages;
  noted public.packages;
  shared public.packages;
  silent public.packages;
  scanned public.packages;
  confirmed public.packages;
  waiting public.packages;
  agreed public.packages;
  context constant jsonb := '{"email_at":"2026-12-01T08:00:00Z","postcode":"75011","country":"FR"}';
  put_away integer;
begin
  if has_column_privilege('authenticated', 'public.packages', 'verify_until', 'UPDATE')
      or has_column_privilege('authenticated', 'public.packages', 'verify_context', 'UPDATE')
      or has_column_privilege('anon', 'public.packages', 'verify_until', 'UPDATE') then
    raise exception 'A reader can mark a parcel to verify';
  end if;
  -- The owner's reads ask for verify_until (SupabaseUserClient.packageSelect).
  if not has_column_privilege('authenticated', 'public.packages', 'verify_until', 'SELECT') then
    raise exception 'A reader cannot read whether a parcel is to verify';
  end if;
  if has_function_privilege('authenticated', 'public.delete_contradicted_parcel(uuid,uuid)', 'execute')
      or has_function_privilege('anon', 'public.put_away_unconfirmed_parcels()', 'execute')
      or has_function_privilege('authenticated', 'public.put_away_unconfirmed_parcels()', 'execute')
      or has_function_privilege('authenticated', 'public.account_contradicted_numbers(uuid,text[])', 'execute')
      or has_function_privilege('anon', 'public.account_contradicted_numbers(uuid,text[])', 'execute')
      or not has_function_privilege('service_role', 'public.account_contradicted_numbers(uuid,text[])', 'execute')
      or not has_function_privilege('service_role', 'public.delete_contradicted_parcel(uuid,uuid)', 'execute')
      or not has_function_privilege('service_role', 'public.put_away_unconfirmed_parcels()', 'execute') then
    raise exception 'The functions for parcels to verify have the wrong grants';
  end if;
  begin
    insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
    values (owner, 'VRFYTEST0009', 'unknown', now() + interval '7 days', '["75011"]');
    raise exception 'A context that is no object was kept';
  exception when check_violation then null;
  end;

  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
  values (owner, 'VRFYTEST0001', 'unknown', now() + interval '7 days', context) returning * into marked;
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context, notifications_muted)
  values (owner, 'VRFYTEST0002', 'unknown', now() + interval '7 days', context, true) returning * into kept;
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
  values (owner, 'VRFYTEST0003', 'unknown', now() + interval '7 days', context) returning * into noted;
  insert into public.package_notes (package_id, user_id, body) values (noted.id, owner, 'Gift for a friend');
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
  values (owner, 'VRFYTEST0004', 'unknown', now() + interval '7 days', context) returning * into shared;
  insert into public.parcel_links (package_id, created_by) values (shared.id, owner);

  -- A contradicting answer deletes only a marked parcel its owner never kept, read at its current generation.
  if public.delete_contradicted_parcel(marked.id, gen_random_uuid()) then
    raise exception 'A parcel whose carrier or inputs changed since its check was deleted';
  end if;
  if public.delete_contradicted_parcel(kept.id, kept.tracking_generation)
      or public.delete_contradicted_parcel(noted.id, noted.tracking_generation)
      or public.delete_contradicted_parcel(shared.id, shared.tracking_generation) then
    raise exception 'A parcel its owner muted, wrote a note on or shared was deleted';
  end if;
  -- Two statements: one expression would read the parcels as they were before its call deleted one.
  if not public.delete_contradicted_parcel(marked.id, marked.tracking_generation) then
    raise exception 'A contradicted parcel was not deleted';
  end if;
  if exists (select from public.packages where id = marked.id) then
    raise exception 'A contradicted parcel is still there';
  end if;
  -- Its number is remembered as contradicted, for its account alone, and a parcel left in place leaves none: no email
  -- adds it in doubt again, while one that gives it for certain does.
  if (select array_agg(tracking_number) from public.account_contradicted_numbers(owner, array['VRFYTEST0001', 'VRFYTEST0002', 'VRFYTEST0003', '', null]))
      is distinct from array['VRFYTEST0001'] then
    raise exception 'The contradicted parcel''s number was not remembered, or another was';
  end if;
  if exists (select from public.account_deleted_numbers(owner, array['VRFYTEST0001'])) then
    raise exception 'A contradicted number counts as one its reader deleted';
  end if;
  if exists (select from public.account_contradicted_numbers(gen_random_uuid(), array['VRFYTEST0001'])) then
    raise exception 'One account''s contradicted number counted for another';
  end if;
  -- Added by hand and deleted for good, it is one its reader deleted.
  insert into public.packages (user_id, tracking_number, carrier) values (owner, 'VRFYTEST0001', 'unknown') returning * into marked;
  if not public.delete_account_package(owner, marked.id) then
    raise exception 'A parcel added by hand was not deleted';
  end if;
  if not exists (select from public.account_deleted_numbers(owner, array['VRFYTEST0001']))
      or exists (select from public.account_contradicted_numbers(owner, array['VRFYTEST0001'])) then
    raise exception 'The reader''s own delete did not count over the contradiction';
  end if;
  update public.packages set verify_until = null where id = kept.id;
  if public.delete_contradicted_parcel(kept.id, kept.tracking_generation) then
    raise exception 'A parcel with no mark was deleted';
  end if;

  -- An agreeing answer clears the mark in its own write, and only clears it.
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
  values (owner, 'VRFYTEST0005', 'unknown', now() + interval '7 days', context) returning * into agreed;
  begin
    perform public.apply_tracking_sync(agreed.id, agreed.tracking_generation, '{"verify_until":"2026-12-20T00:00:00Z"}');
    raise exception 'A check set a mark';
  exception when invalid_parameter_value then null;
  end;
  if not public.apply_tracking_sync(agreed.id, agreed.tracking_generation, '{"sync_status":"ok"}') then
    raise exception 'A check of a marked parcel was turned away';
  end if;
  if (select verify_until from public.packages where id = agreed.id) is null then
    raise exception 'A check that said nothing of the mark cleared it';
  end if;
  if not public.apply_tracking_sync(agreed.id, agreed.tracking_generation, '{"sync_status":"ok","verify_until":null}',
      '[{"provider_event_id":"example:1","stage":"in_transit","description":"Parcel sorted","occurred_at":"2026-12-02T09:00:00Z"}]') then
    raise exception 'A confirming check was turned away';
  end if;
  select * into agreed from public.packages where id = agreed.id;
  if agreed.verify_until is not null or agreed.verify_context is distinct from context or agreed.sync_status <> 'ok' then
    raise exception 'A confirming check left the mark, or lost the rest of its write';
  end if;

  -- Once the mark runs out: a silent parcel is archived; one with a scan, a confirmed carrier or its owner's note keeps
  -- its place and loses the mark; one whose mark still runs is left alone.
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
  values (owner, 'VRFYTEST0006', 'unknown', now() - interval '1 minute', context) returning * into silent;
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
  values (owner, 'VRFYTEST0007', 'unknown', now() - interval '1 minute', context) returning * into scanned;
  insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at)
  values (scanned.id, 'example:2', 'in_transit', 'Parcel sorted', now() - interval '2 days');
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context, carrier_data)
  values (owner, 'VRFYTEST0008', 'unknown', now() - interval '1 minute', context,
    '{"routing":{"confirmed_carrier":"dhl"}}') returning * into confirmed;
  update public.packages set verify_until = now() - interval '1 minute' where id = noted.id;
  insert into public.packages (user_id, tracking_number, carrier, verify_until, verify_context)
  values (owner, 'VRFYTEST0010', 'unknown', now() + interval '1 day', context) returning * into waiting;
  if not exists (select from public.tracking_events where package_id = silent.id and provider_event_id like 'app:%') then
    raise exception 'The silent parcel had no row of Peek''s own';
  end if;

  put_away := public.put_away_unconfirmed_parcels();
  if put_away <> 1 then
    raise exception 'The upkeep put % parcels away (1)', put_away;
  end if;
  select * into silent from public.packages where id = silent.id;
  if silent.archived_at is null or silent.verify_until is not null then
    raise exception 'A silent parcel was not put away';
  end if;
  if exists (select from public.packages where id in (scanned.id, confirmed.id, noted.id)
      and (archived_at is not null or verify_until is not null)) then
    raise exception 'A parcel with a scan, a confirmed carrier or its owner''s note was put away, or kept its mark';
  end if;
  if (select verify_until from public.packages where id = waiting.id) is null then
    raise exception 'A mark that still runs was cleared';
  end if;
  if public.put_away_unconfirmed_parcels() <> 0 then
    raise exception 'The upkeep put parcels away twice';
  end if;
end;
$$;

rollback;
