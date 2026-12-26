\set ON_ERROR_STOP on
begin;

-- The device's postcode and the functions behind it belong to the server.
do $$
declare
  role_name text;
  service_function text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if has_column_privilege(role_name, 'public.parcel_links', 'delivery_postcode', 'SELECT') then
      raise exception '% may read a link''s delivery postcode', role_name;
    end if;
    foreach service_function in array array[
      'public.set_parcel_link_delivery_postcode(text,text,text,text)',
      'public.give_link_delivery_postcode(uuid,uuid,text,text,jsonb)',
      'public.hold_link_delivery_postcode(uuid,uuid)',
      'public.give_parcel_link_provider_postcode(text,text,text)'
    ] loop
      if has_function_privilege(role_name, service_function, 'EXECUTE') then
        raise exception '% may execute %', role_name, service_function;
      end if;
    end loop;
  end loop;
end;
$$;

set local role service_role;

-- A lookup's own carrier may be given the postcode it lacks, another for one it refused or could not check, and the one
-- a tracking service asks for.
do $$
declare
  key_a constant text := repeat('a', 64);
  key_b constant text := repeat('b', 64);
  first jsonb;
  link_a text;
  parcel uuid;
  claim jsonb;
  filed jsonb;
  again jsonb;
begin
  first := public.create_one_off_parcel('01234567890123', 'dpd', null, null, key_a);
  link_a := first#>>'{link,id}';
  parcel := (first#>>'{package,id}')::uuid;
  claim := public.claim_parcel_link_postcode(link_a, key_a, 'dpd', 5);
  if claim->>'attempt' is null or claim->'provider_asked' <> 'false' then
    raise exception 'A lookup''s own carrier was not given the postcode it lacks: %', claim;
  end if;
  if public.claim_parcel_link_postcode(link_a, key_a, 'dhl', 5) <> '{"asked": false}' then
    raise exception 'A carrier other than the lookup''s took a try';
  end if;
  filed := public.file_parcel_link_postcode(link_a, key_a, 'dpd', '75001', 'FR');
  if filed->'created' <> 'true' or filed#>>'{package,dpd_postcode}' <> '75001' or filed#>>'{package,carrier}' <> 'dpd'
      or exists (select 1 from public.packages where id = parcel) then
    raise exception 'A lookup was not filed under its own carrier with the postcode: %', filed;
  end if;
  parcel := (filed#>>'{package,id}')::uuid;
  -- A postcode it holds and nobody refused is not asked again.
  if public.claim_parcel_link_postcode(link_a, key_a, 'dpd', 5) <> '{"asked": false}' then
    raise exception 'A lookup whose carrier took its postcode took a try';
  end if;
  update public.packages set carrier_data = carrier_data || '{"routing":{"postcode_refused":{"carrier":"dpd"}}}' where id = parcel;
  if public.claim_parcel_link_postcode(link_a, key_a, 'dpd', 5)->>'attempt' is null then
    raise exception 'A refused postcode could not be replaced';
  end if;
  update public.packages set carrier_data = carrier_data - 'routing' || '{"dpd_postcode_verified":false}' where id = parcel;
  if public.claim_parcel_link_postcode(link_a, key_a, 'dpd', 5)->>'attempt' is null then
    raise exception 'A postcode the carrier could not check could not be replaced';
  end if;
  update public.packages
  set carrier_data = (carrier_data - 'dpd_postcode_verified') || '{"routing":{"provider_input_needed":{"provider":"Ship24","field":"dpdPostcode"}}}'
  where id = parcel;
  claim := public.claim_parcel_link_postcode(link_a, key_a, 'dpd', 5);
  if claim->'provider_asked' <> 'true' then raise exception 'A tracking service''s ask was not told: %', claim; end if;

  -- A counted filing keeps the link's tries; another postcode files the lookup anew.
  again := public.file_parcel_link_postcode(link_a, key_a, 'dpd', '75002', 'FR', true);
  if again->'created' <> 'true' or again#>>'{package,dpd_postcode}' <> '75002'
      or (select count(*) from public.parcel_link_postcode_attempts where link_id = link_a) <> 3 then
    raise exception 'A counted filing did not keep the link''s tries: %', again;
  end if;
  -- Over, the parcel asks for nothing.
  update public.packages set current_stage = 'delivered', dpd_postcode = null where id = (again#>>'{package,id}')::uuid;
  if public.claim_parcel_link_postcode(link_a, key_a, 'dpd', 5) <> '{"asked": false}' then
    raise exception 'A delivered lookup took a try';
  end if;
  -- Nothing is asked of a lookup filed under no carrier.
  first := public.create_one_off_parcel('JT0000000000002', 'unknown', null, null, key_b);
  if public.claim_parcel_link_postcode(first#>>'{link,id}', key_b, 'unknown', 5) <> '{"asked": false}' then
    raise exception 'A lookup filed under no carrier took a try for it';
  end if;
end;
$$;

-- The device's postcode: kept for the key's holder only, and given to a parcel only its link follows.
do $$
declare
  key_a constant text := repeat('c', 64);
  key_b constant text := repeat('d', 64);
  first jsonb;
  second jsonb;
  link_a text;
  parcel uuid;
  generation uuid;
  failed boolean := false;
begin
  first := public.create_one_off_parcel('3SABCD000000099', 'spring-gds', null, null, key_a);
  link_a := first#>>'{link,id}';
  parcel := (first#>>'{package,id}')::uuid;
  if public.set_parcel_link_delivery_postcode(link_a, key_b, '1012 AB', 'NL') then
    raise exception 'A wrong key kept a postcode';
  end if;
  if not public.set_parcel_link_delivery_postcode(link_a, key_a, '1012 AB', 'NL')
      or public.set_parcel_link_delivery_postcode(link_a, key_a, '1012 AB', 'NL') then
    raise exception 'The same postcode was not kept once';
  end if;
  if public.public_parcel(link_a, key_a)::text like '%1012 AB%' then
    raise exception 'A link''s answer shows its device''s postcode';
  end if;
  begin
    perform public.set_parcel_link_delivery_postcode(link_a, key_a, '1012 AB', null);
  exception when sqlstate '22023' then failed := true;
  end;
  if not failed then raise exception 'A postcode was kept without its country'; end if;

  -- Another lookup of the parcel: it is not this link's alone.
  second := public.create_one_off_parcel('3SABCD000000099', 'spring-gds', null, null, key_b);
  if second#>>'{package,id}' <> parcel::text then raise exception 'The two lookups do not share a parcel'; end if;
  select tracking_generation into generation from public.packages where id = parcel;
  if public.give_link_delivery_postcode(parcel, generation, 'spring-gds', '1012 AB', '{"account_postcode":true}') then
    raise exception 'A parcel two lookups share was given one device''s postcode';
  end if;
  perform public.forget_parcel_link(second#>>'{link,id}', key_b);

  if public.give_link_delivery_postcode(parcel, gen_random_uuid(), 'spring-gds', '1012 AB', '{"account_postcode":true}') then
    raise exception 'A parcel whose tracking changed was given a postcode';
  end if;
  if not public.give_link_delivery_postcode(parcel, generation, 'spring-gds', '1012 AB', '{"account_postcode":true}')
      or (select dpd_postcode from public.packages where id = parcel) <> '1012 AB'
      or (select sync_status from public.packages where id = parcel) <> 'pending' then
    raise exception 'A parcel only its link follows was not given its device''s postcode';
  end if;
  select tracking_generation into generation from public.packages where id = parcel;
  if public.give_link_delivery_postcode(parcel, generation, 'spring-gds', '1012 AB', '{"account_postcode":true}') then
    raise exception 'A parcel with a postcode was given another';
  end if;

  -- Cleared, it is no longer given.
  first := public.create_one_off_parcel('3SABCD000000098', 'spring-gds', null, null, key_a);
  perform public.set_parcel_link_delivery_postcode(first#>>'{link,id}', key_a, '1012 AB', 'NL');
  perform public.set_parcel_link_delivery_postcode(first#>>'{link,id}', key_a, null, null);
  select tracking_generation into generation from public.packages where id = (first#>>'{package,id}')::uuid;
  if public.give_link_delivery_postcode((first#>>'{package,id}')::uuid, generation, 'spring-gds', '1012 AB', '{}') then
    raise exception 'A cleared postcode was given';
  end if;
end;
$$;
-- A tracking service's ask, for a carrier that takes no postcode: given in place to a parcel only the link follows, else
-- to a parcel of the link's own, which no other lookup joins.
do $$
declare
  key_a constant text := repeat('e', 64);
  key_b constant text := repeat('f', 64);
  key_c constant text := repeat('1', 64);
  first jsonb;
  second jsonb;
  given jsonb;
  third jsonb;
  parcel uuid;
  generation uuid;
begin
  first := public.create_one_off_parcel('LX123456789CN', 'unknown', null, null, key_a);
  parcel := (first#>>'{package,id}')::uuid;
  if public.give_parcel_link_provider_postcode(first#>>'{link,id}', key_a, '75001') <> '{"asked": false}' then
    raise exception 'A postcode no service asked for was given';
  end if;
  update public.packages
  set carrier_data = '{"routing":{"provider_input_needed":{"provider":"Ship24","field":"dpdPostcode"},"failures":{"Ship24":{"kind":"input_required"},"dhl":{"kind":"input_required"}}}}'
  where id = parcel;
  if public.claim_parcel_link_postcode(first#>>'{link,id}', key_a, 'unknown', 5)->'provider_asked' <> 'true' then
    raise exception 'A lookup filed under no carrier was not given a service''s ask';
  end if;
  select tracking_generation into generation from public.packages where id = parcel;
  given := public.give_parcel_link_provider_postcode(first#>>'{link,id}', key_b, '75001');
  if given is not null then raise exception 'A wrong key gave a postcode'; end if;
  given := public.give_parcel_link_provider_postcode(first#>>'{link,id}', key_a, ' 75 001 ');
  if given->'created' <> 'false' or (given#>>'{package,id}')::uuid <> parcel
      or (select carrier_data->'universal_input' from public.packages where id = parcel)
        <> '{"number":"LX123456789CN","postcode":"75 001"}'::jsonb
      or (select carrier_data #> '{routing,provider_input_needed}' from public.packages where id = parcel) is not null
      or (select carrier_data #> '{routing,failures}' from public.packages where id = parcel) <> '{"dhl":{"kind":"input_required"}}'::jsonb
      or (select tracking_generation from public.packages where id = parcel) = generation then
    raise exception 'A parcel only the link follows did not take the service''s postcode: %', given;
  end if;
  if (select count(*) from public.parcel_link_postcode_attempts where link_id = first#>>'{link,id}') <> 1 then
    raise exception 'The service''s postcode did not keep the try it spent';
  end if;
  -- No other lookup joins it.
  second := public.create_one_off_parcel('LX123456789CN', 'unknown', null, null, key_b);
  if (second#>>'{package,id}')::uuid = parcel or second->'created' <> 'true' then
    raise exception 'Another lookup joined a parcel holding a service''s postcode';
  end if;

  -- Shared, the parcel stays as it is and the link moves to one of its own.
  third := public.create_one_off_parcel('LX123456789CN', 'unknown', null, null, key_c);
  if third#>>'{package,id}' <> second#>>'{package,id}' then raise exception 'The two lookups do not share a parcel'; end if;
  update public.packages
  set carrier_data = '{"routing":{"provider_input_needed":{"provider":"Ship24","field":"dpdPostcode"}}}'
  where id = (second#>>'{package,id}')::uuid;
  given := public.give_parcel_link_provider_postcode(second#>>'{link,id}', key_b, '75002');
  if given->'created' <> 'true' or given#>>'{package,id}' = second#>>'{package,id}'
      or (select carrier_data->'universal_input' from public.packages where id = (given#>>'{package,id}')::uuid)
        <> '{"number":"LX123456789CN","postcode":"75002"}'::jsonb
      or (select carrier_data ? 'universal_input' from public.packages where id = (second#>>'{package,id}')::uuid)
      or not exists (select 1 from public.parcel_links where id = third#>>'{link,id}' and package_id = (second#>>'{package,id}')::uuid) then
    raise exception 'A shared parcel took one link''s service postcode: %', given;
  end if;
  -- Its owner changing the carrier back keeps the parcel of its own.
  third := public.change_parcel_link_carrier(second#>>'{link,id}', key_b, 'unknown', null, null);
  if third->'changed' <> 'false' then raise exception 'A link left the parcel holding its service postcode: %', third; end if;
end;
$$;
-- A parcel asked at the carrier it was handed to with a guest's device postcode is that guest's alone; one asked with
-- the postcode its lookups gave is joined as before.
do $$
declare
  key_a constant text := repeat('2', 64);
  key_b constant text := repeat('3', 64);
  first jsonb;
  second jsonb;
begin
  first := public.create_one_off_parcel('LX123456780CN', 'unknown', null, null, key_a);
  update public.packages
  set carrier_data = '{"handoff_postcode":{"carrier":"spring-gds","number":"3SABCD1234567","postcode":"1012AB","country":"NL","found":true}}'
  where id = (first#>>'{package,id}')::uuid;
  second := public.create_one_off_parcel('LX123456780CN', 'unknown', null, null, key_b);
  if second#>>'{package,id}' <> first#>>'{package,id}' then
    raise exception 'A lookup did not join a parcel asked with no device''s postcode';
  end if;
  perform public.forget_parcel_link(second#>>'{link,id}', key_b);
  update public.packages
  set carrier_data = jsonb_set(carrier_data, '{handoff_postcode,device}', 'true')
  where id = (first#>>'{package,id}')::uuid;
  second := public.create_one_off_parcel('LX123456780CN', 'unknown', null, null, key_b);
  if second#>>'{package,id}' = first#>>'{package,id}' then
    raise exception 'Another lookup joined a parcel asked with a guest''s device postcode';
  end if;
end;
$$;
-- A check keeps a guest's parcel to its only link before it asks a carrier with their device's postcode: a lookup made while
-- the carrier is being asked gets a parcel of its own, and none of what the postcode opened.
do $$
declare
  key_a constant text := repeat('4', 64);
  key_b constant text := repeat('5', 64);
  first jsonb;
  second jsonb;
  parcel uuid;
  generation uuid;
  revision bigint;
begin
  first := public.create_one_off_parcel('LX123456781CN', 'unknown', null, null, key_a);
  parcel := (first#>>'{package,id}')::uuid;
  update public.packages set carrier_data = '{"handoff_postcode":{"carrier":"spring-gds","found":false},"tracking_provider":"Kept"}' where id = parcel;
  select tracking_generation, sync_revision into generation, revision from public.packages where id = parcel;
  if public.hold_link_delivery_postcode(parcel, generation) then raise exception 'A link without a postcode kept its parcel'; end if;
  perform public.set_parcel_link_delivery_postcode(first#>>'{link,id}', key_a, '1012 AB', 'NL');
  if public.hold_link_delivery_postcode(parcel, gen_random_uuid()) then raise exception 'A parcel whose tracking changed was kept'; end if;

  second := public.create_one_off_parcel('LX123456781CN', 'unknown', null, null, key_b);
  if public.hold_link_delivery_postcode(parcel, generation) or (select carrier_data#>'{handoff_postcode,device}' from public.packages where id = parcel) is not null then
    raise exception 'A parcel two lookups share was kept to one';
  end if;
  perform public.forget_parcel_link(second#>>'{link,id}', key_b);

  if not public.hold_link_delivery_postcode(parcel, generation) or not public.hold_link_delivery_postcode(parcel, generation) then
    raise exception 'A parcel only its link follows was not kept to it';
  end if;
  if (select (carrier_data, tracking_generation, sync_revision)::text from public.packages where id = parcel)
      <> ('{"handoff_postcode":{"carrier":"spring-gds","found":false,"device":true},"tracking_provider":"Kept"}'::jsonb, generation, revision)::text then
    raise exception 'Keeping a parcel to its link changed more than its mark, which the check under way would not be stored over';
  end if;
  second := public.create_one_off_parcel('LX123456781CN', 'unknown', null, null, key_b);
  if second#>>'{package,id}' = parcel::text then raise exception 'A lookup joined a parcel being asked with another''s postcode'; end if;
end;
$$;
-- A check that files a guest's lookup under another carrier takes off what its first carrier was asked with, and leaves the
-- scans that opened: no other lookup joins it from then on. One filed without any is joined as before, under either carrier.
do $$
declare
  key_a constant text := repeat('6', 64);
  key_b constant text := repeat('7', 64);
  given record;
  first jsonb;
  second jsonb;
  parcel public.packages;
  stored jsonb;
  typed text;
begin
  for given in select * from (values
    ('its postcode', '1Z999AA10123456784', 'dpd', null, '75001', null, false),
    ('its phone digits', 'JMX000000000001', 'j-and-t-mx', null, null, '1234', false),
    ('its tracking link', '1234567890', 'trans-o-flex', 'https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=1234567890&zip=10115', null, null, false),
    ('its number alone', '1Z999AA10123456795', 'dpd', null, null, null, true)
  ) as rows(asked_with, tracking_number, carrier, tracking_url, postcode, digits, joined) loop
    first := public.create_one_off_parcel(given.tracking_number, given.carrier, given.tracking_url, given.postcode, key_a, given.digits);
    -- As the server stores the check that files it under UPS, then a later one: the parcel's data anew each time.
    stored := jsonb_build_object('auto_changed_from', given.carrier, 'auto_changed_to', 'ups', 'routing', jsonb_build_object(
      'configured_carrier', 'ups', 'confirmed_carrier', 'ups', 'confirmed_number', given.tracking_number));
    for checked in 1..2 loop
      select * into parcel from public.packages where id = (first#>>'{package,id}')::uuid;
      perform public.apply_tracking_sync(parcel.id, parcel.tracking_generation, jsonb_build_object('carrier_data', stored)
        || case checked when 1 then '{"carrier": "ups", "tracking_url": null, "dpd_postcode": null}'::jsonb else '{}' end, '[]');
      select * into parcel from public.packages where id = parcel.id;
      if (parcel.carrier, parcel.tracking_url, parcel.dpd_postcode, parcel.phone_digits) is distinct from ('ups', null::text, null::text, null::text) then
        raise exception 'A lookup made with % was not filed under UPS without it: %', given.asked_with, parcel.carrier;
      end if;
      foreach typed in array array['ups', given.carrier] loop
        second := public.create_one_off_parcel(given.tracking_number, typed, null, null, key_b);
        if ((second#>>'{package,id}')::uuid = parcel.id) <> given.joined then
          raise exception 'After check %, a lookup under % of a parcel first asked with % joined it: %', checked, typed, given.asked_with, not given.joined;
        end if;
        perform public.forget_parcel_link(second#>>'{link,id}', key_b);
      end loop;
    end loop;
    if public.change_parcel_link_carrier(first#>>'{link,id}', key_a, 'ups', null, null)->'changed' <> 'false' then
      raise exception 'A guest left their own parcel, first asked with %', given.asked_with;
    end if;
  end loop;
end;
$$;
rollback;
