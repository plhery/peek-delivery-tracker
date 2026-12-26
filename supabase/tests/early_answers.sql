\set ON_ERROR_STOP on
-- A lookup's carrier answers while the parcel's first check asks others: the answer is kept beside the parcel for its
-- page alone. The parcel, its scans and every waiting alert stay as they were, and only that check's parcel has one.
begin;

insert into auth.users (id, email, is_anonymous) values
  ('5b000000-0000-4000-8000-000000000001', 'early-answer@example.test', false);

do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if has_table_privilege(role_name, 'public.package_early_answers', 'SELECT')
        or has_function_privilege(role_name, 'public.keep_early_answer(uuid,uuid,jsonb)', 'EXECUTE')
        or has_function_privilege(role_name, 'public.read_early_answer(uuid,boolean)', 'EXECUTE') then
      raise exception '% may read or keep an early answer', role_name;
    end if;
  end loop;
end;
$$;

set local role service_role;

do $$
declare
  key_a constant text := repeat('a', 64);
  told constant jsonb := '{"stage":"in_transit","text":"Synthetic scan","events":[{"stage":"in_transit","description":"Synthetic scan"}]}';
  answer jsonb;
  link text;
  parcel uuid;
  generation uuid;
  before jsonb;
begin
  answer := public.create_one_off_parcel('EARLYANSWER01', 'unknown', null, null, key_a);
  link := answer#>>'{link,id}';
  parcel := (answer#>>'{package,id}')::uuid;
  if public.add_parcel_link_app_alert(link, key_a, repeat('0f', 32), 'production', 'en', 'all') <> 'added' then
    raise exception 'The lookup took no alert';
  end if;
  update public.parcel_link_alerts set created_at = now() - interval '1 hour' where link_id = link;
  select tracking_generation into generation from public.packages where id = parcel;

  -- Not before its check runs, nor for a check of the parcel as it was before a change of carrier.
  if public.keep_early_answer(parcel, generation, told) then raise exception 'A parcel in no check kept an answer'; end if;
  update public.packages set sync_status = 'syncing' where id = parcel;
  if public.keep_early_answer(parcel, gen_random_uuid(), told) then raise exception 'An older check kept an answer'; end if;

  select to_jsonb(package) into before from public.packages as package where id = parcel;
  if not public.keep_early_answer(parcel, generation, told) then raise exception 'The first check kept no answer'; end if;
  if public.read_early_answer(parcel, false) is distinct from told then raise exception 'The page reads another answer'; end if;
  if exists (select 1 from public.package_early_answers where package_id = parcel and shown_at is not null) then
    raise exception 'A page out of sight counts as shown';
  end if;
  if public.read_early_answer(parcel, true) is distinct from told then raise exception 'The page in sight reads another answer'; end if;
  if not exists (select 1 from public.package_early_answers where package_id = parcel and shown_at is not null) then
    raise exception 'A page in sight does not count as shown';
  end if;

  -- The parcel, its scans and what waits to be sent know nothing of it.
  if (select to_jsonb(package) from public.packages as package where id = parcel) is distinct from before
      or exists (select 1 from public.tracking_events where package_id = parcel and provider_event_id <> 'app:pending')
      or exists (select 1 from public.pending_parcel_link_alerts where link_id = link)
      or (public.parcel_link_view(link, key_a)#>>'{package,current_stage}') <> 'pending'
      or jsonb_array_length(public.parcel_link_view(link, key_a)#>'{package,tracking_events}') <> 1 then
    raise exception 'An early answer reached the parcel, its scans, its alerts or its stored link';
  end if;

  -- Once the check has ended, the page reads the parcel alone, whether or not the row is gone.
  update public.packages set sync_status = 'ok', last_synced_at = now() where id = parcel;
  if public.read_early_answer(parcel, true) is not null then raise exception 'An early answer outlived its check'; end if;
  if public.keep_early_answer(parcel, generation, told) then raise exception 'A later check kept an answer'; end if;

  -- One a stopped check left goes after an hour, and any goes with its parcel.
  update public.package_early_answers set kept_at = now() - interval '2 hours' where package_id = parcel;
  answer := public.create_one_off_parcel('EARLYANSWER02', 'unknown', null, null, key_a);
  parcel := (answer#>>'{package,id}')::uuid;
  update public.packages set sync_status = 'syncing' where id = parcel returning tracking_generation into generation;
  if not public.keep_early_answer(parcel, generation, told) then raise exception 'The next lookup kept no answer'; end if;
  if exists (select 1 from public.package_early_answers where package_id <> parcel) then
    raise exception 'An answer a stopped check left stays';
  end if;
  delete from public.packages where id = parcel;
  if exists (select 1 from public.package_early_answers) then raise exception 'An early answer outlived its parcel'; end if;

  -- Nor does a parcel with a scan of its own, or one in an account, keep one.
  answer := public.create_one_off_parcel('EARLYANSWER03', 'unknown', null, null, key_a);
  parcel := (answer#>>'{package,id}')::uuid;
  update public.packages set sync_status = 'syncing' where id = parcel returning tracking_generation into generation;
  insert into public.tracking_events (package_id, provider_event_id, stage, description, occurred_at)
  values (parcel, 'test:own', 'in_transit', 'Synthetic scan', now());
  if public.keep_early_answer(parcel, generation, told) then raise exception 'A parcel with a scan of its own kept an answer'; end if;
end;
$$;

reset role;

do $$
declare
  generation uuid;
begin
  insert into public.packages (id, user_id, tracking_number, carrier, label, sync_status)
  values ('5b000000-0000-4000-8000-000000000011', '5b000000-0000-4000-8000-000000000001', 'EARLYANSWER04', 'ups', '', 'syncing')
  returning tracking_generation into generation;
  if public.keep_early_answer('5b000000-0000-4000-8000-000000000011', generation, '{"stage":"in_transit"}') then
    raise exception 'A parcel in an account kept an answer';
  end if;
end;
$$;

rollback;
