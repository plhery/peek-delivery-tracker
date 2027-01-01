\set ON_ERROR_STOP on
-- The tracking API for shops: what a shop registers, pays for, is told and may delete, and that none of it is a reader's.
begin;

insert into auth.users (id, email, is_anonymous) values
  ('5c000000-0000-4000-8000-000000000001', 'shop-one@example.test', false),
  ('5c000000-0000-4000-8000-000000000002', 'shop-two@example.test', false);

do $$
declare
  role_name text;
  name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    foreach name in array array['api_customers', 'api_keys', 'api_credit_packs', 'api_parcels', 'api_callbacks', 'api_usage_days',
      'api_carrier_checks'] loop
      if has_table_privilege(role_name, 'public.' || name, 'SELECT') then raise exception '% may read %', role_name, name; end if;
    end loop;
    for name in select procedure.oid::regprocedure::text from pg_proc as procedure
      where procedure.pronamespace = 'public'::regnamespace and procedure.proname ~ '(^|_)api_' loop
      if has_function_privilege(role_name, name, 'EXECUTE') then raise exception '% may run %', role_name, name; end if;
    end loop;
  end loop;
  if private.invite_api_customer('Shop-One@example.test') is null then raise exception 'The invitation opened nothing'; end if;
  begin
    perform private.invite_api_customer('nobody@example.test');
    raise exception 'An address without an account was invited';
  exception when no_data_found then null;
  end;
end;
$$;

set local role service_role;

create function pg_temp.item(p_number text, p_more jsonb default '{}'::jsonb) returns jsonb language sql as $$
  select jsonb_build_object('id', 'pcl_' || left(md5(p_number || clock_timestamp()::text), 22), 'number', p_number, 'number_key', p_number,
    'package', jsonb_build_object('tracking_number', p_number, 'carrier', 'dhl', 'carrier_data', '{}'::jsonb)) || p_more;
$$;
create function pg_temp.register(p_customer uuid, p_items jsonb, p_limit integer default 1000) returns jsonb language sql as $$
  select public.register_api_parcels(p_customer, p_items, p_limit, 100000);
$$;

do $$
declare
  shop public.api_customers;
  other public.api_customers;
  answer jsonb;
  parcel public.api_parcels;
  again public.api_parcels;
  due public.api_parcels;
  call jsonb;
  pack public.api_credit_packs;
  secret constant text := 'whsec_' || repeat('A', 43) || '=';
  spot integer;
begin
  select * into shop from public.api_customers where user_id = '5c000000-0000-4000-8000-000000000001';
  other := public.open_api_customer('5c000000-0000-4000-8000-000000000002');
  if (public.open_api_customer(shop.user_id)).id <> shop.id or public.api_credits_left(shop.id) <> 50 then
    raise exception 'A customer opened twice, or without its 50 free parcels';
  end if;

  -- Keys: two live ones at a time, and a new test key replaces the one before.
  if (public.add_api_key(shop.id, 'live', repeat('1', 64), 'aaaa')).id is null
      or (public.add_api_key(shop.id, 'live', repeat('2', 64), 'bbbb')).id is null
      or (public.add_api_key(shop.id, 'live', repeat('3', 64), 'cccc')).id is not null then
    raise exception 'A shop has more or fewer than two live keys';
  end if;
  perform public.add_api_key(shop.id, 'test', repeat('4', 64), 'dddd', 'peek_test_dddd');
  perform public.add_api_key(shop.id, 'test', repeat('5', 64), 'eeee', 'peek_test_eeee');
  if (select count(*) from public.api_keys where customer_id = shop.id and mode = 'test' and revoked_at is null) <> 1
      or exists (select 1 from public.api_keys where hint = 'dddd' and plain is not null) then
    raise exception 'The test key before still works, or is still readable';
  end if;

  -- One parcel: a package without a reader, a held credit, and a check at once.
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0001', '{"reference":"order-1","postcode":"8001"}')));
  if answer #>> '{results,0,outcome}' <> 'created' or (answer ->> 'left')::integer <> 49 then raise exception 'Not created: %', answer; end if;
  select * into parcel from public.api_parcels where id = answer #>> '{results,0,parcel,id}';
  if parcel.credit <> 'held' or not parcel.first_in_line or parcel.version <> 1 or parcel.status <> 'pending' or not parcel.input_changed
      or not exists (select 1 from public.packages where id = parcel.package_id and user_id is null and not one_off and api_customer_id = shop.id) then
    raise exception 'The parcel starts otherwise: %', to_jsonb(parcel);
  end if;

  -- Sent again it is the same parcel, for no second credit. Only the details given change.
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0001')));
  if answer #>> '{results,0,outcome}' <> 'existing' or (answer ->> 'left')::integer <> 49 then raise exception 'Sent twice, paid twice: %', answer; end if;
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0001', '{"label":"Lamp"}')));
  select * into again from public.api_parcels where id = parcel.id;
  if answer #>> '{results,0,outcome}' <> 'updated' or again.reference <> 'order-1' or again.label <> 'Lamp' or again.postcode <> '8001' or again.version <> 2 then
    raise exception 'A detail left out was lost: %', to_jsonb(again);
  end if;
  -- Written as its carrier writes it, or changed by its id, it is the same parcel too.
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0001', '{"number_key":"MPSSHOPAPI0001"}')));
  if answer #>> '{results,0,outcome}' <> 'existing' then raise exception 'One parcel written two ways was paid twice: %', answer; end if;
  update public.api_parcels set state = '{"status":"pending","needs":["postcode"]}' where id = parcel.id;
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('ANOTHERFORM', jsonb_build_object('parcel_id', parcel.id, 'postcode', '8001'))));
  if answer #>> '{results,0,outcome}' <> 'existing' or answer #>> '{results,0,parcel,state,needs,0}' <> 'postcode' then
    raise exception 'The postcode it had took its question away: %', answer;
  end if;
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('ANOTHERFORM', jsonb_build_object('parcel_id', parcel.id, 'postcode', '8002'))));
  if answer #>> '{results,0,parcel,id}' <> parcel.id or answer #> '{results,0,parcel,state,needs}' <> '[]' then
    raise exception 'A postcode given leaves the question: %', answer;
  end if;
  answer := pg_temp.register(other.id, jsonb_build_array(pg_temp.item('ANOTHERFORM', jsonb_build_object('parcel_id', parcel.id, 'postcode', '8003'))));
  if answer #>> '{results,0,outcome}' <> 'gone' then raise exception 'A shop changed another shop''s parcel: %', answer; end if;
  -- Another shop follows the same number as its own.
  answer := pg_temp.register(other.id, jsonb_build_array(pg_temp.item('SHOPAPI0001')));
  if answer #>> '{results,0,outcome}' <> 'created' or answer #>> '{results,0,parcel,id}' = parcel.id then raise exception 'Two shops share a parcel'; end if;
  if public.delete_api_parcel(shop.id, answer #>> '{results,0,parcel,id}') then raise exception 'A shop deleted another shop''s parcel'; end if;
  if not public.delete_api_parcel(other.id, answer #>> '{results,0,parcel,id}') then raise exception 'The parcel was not deleted'; end if;
  if public.api_credits_left(other.id) <> 50 then raise exception 'A parcel deleted before its first answer kept its credit'; end if;
  if (select count(*) from public.packages where tracking_number = 'SHOPAPI0001') <> 1 then raise exception 'A deleted parcel left its package'; end if;

  -- A check: nothing is told without an address, and the first answer spends the credit.
  due := null;
  select * into due from public.claim_api_check(false, 300, array['unknown']);
  if due.id is not null then raise exception 'A parcel of a carrier left for now was claimed'; end if;
  select * into due from public.claim_api_check(false, 300, array['dhl']);
  if due.id is distinct from parcel.id then raise exception 'The parcel due was not claimed'; end if;
  select * into again from public.claim_api_check(false, 300);
  if again.id is not null then raise exception 'A parcel in its check was claimed again'; end if;
  again := public.record_api_check(due.id, due.version - 1, now(), true, true, now() + interval '3 hours', '{"status":"in_transit"}');
  if again.id is not null then raise exception 'A check wrote over what the shop changed'; end if;
  again := public.record_api_check(due.id, due.version, now(), true, true, now() + interval '3 hours', '{"status":"in_transit"}', null,
    jsonb_build_array(jsonb_build_object('id', 'msg_' || repeat('a', 22), 'type', 'parcel.updated', 'payload', '{}'::jsonb)));
  if again.credit <> 'spent' or again.version <> due.version + 1 or again.status <> 'in_transit' or again.checking_until is not null
      or again.input_changed or exists (select 1 from public.api_callbacks) then
    raise exception 'The check ended otherwise: %', to_jsonb(again);
  end if;

  -- With an address, calls wait for it, in a parcel's order.
  perform public.set_api_callback(shop.id, 'https://shop.example/peek', secret);
  again := public.record_api_check(again.id, again.version, now(), true, true, now() + interval '30 minutes', '{"status":"out_for_delivery"}', null,
    jsonb_build_array(jsonb_build_object('id', 'msg_' || repeat('a', 22), 'type', 'parcel.updated', 'payload', '{"n":1}'::jsonb)));
  again := public.record_api_check(again.id, again.version, now(), true, true, now() + interval '30 minutes', '{"status":"delivered"}', null,
    jsonb_build_array(jsonb_build_object('id', 'msg_' || repeat('b', 22), 'type', 'parcel.updated', 'payload', '{"n":2}'::jsonb)));
  call := public.claim_api_callback(30);
  if call #>> '{callback,payload,n}' <> '1' or call ->> 'url' <> 'https://shop.example/peek' or call ->> 'secret' <> secret then
    raise exception 'The first call is another: %', call;
  end if;
  if public.claim_api_callback(30) is not null then raise exception 'A parcel''s second call went out beside its first'; end if;
  perform public.record_api_callback(call #>> '{callback,id}', false, 503, 'Answered 503', 40, now() + interval '5 minutes');
  if (select callback_failing_since from public.api_customers where id = shop.id) is null or public.claim_api_callback(30) is not null then
    raise exception 'A refused call was not held for later';
  end if;
  -- An answer brings the others forward.
  update public.api_callbacks set next_attempt_at = now() where id = call #>> '{callback,id}';
  call := public.claim_api_callback(30);
  perform public.record_api_callback(call #>> '{callback,id}', true, 204, null, 40, null);
  call := public.claim_api_callback(30);
  if call #>> '{callback,payload,n}' <> '2' or (select callback_failing_since from public.api_customers where id = shop.id) is not null then
    raise exception 'The second call did not follow: %', call;
  end if;
  perform public.record_api_callback(call #>> '{callback,id}', false, null, 'No answer', 10000, null);
  answer := public.api_shop_counts(shop.id);
  if (answer ->> 'following')::integer <> (select count(*) from public.api_parcels where customer_id = shop.id and test is null and ended is null)
      or (answer ->> 'calls')::integer <> (select sum(callbacks) from public.api_usage_days where customer_id = shop.id)
      or not answer ? 'next_try_at' then
    raise exception 'The shop''s page counts other parcels: %', answer;
  end if;
  if public.api_shop_counts(gen_random_uuid()) ->> 'following' <> '0' then raise exception 'A shop that is nobody''s has parcels'; end if;
  if public.replay_api_callbacks(other.id) <> 0 or public.replay_api_callbacks(shop.id) <> 1 then raise exception 'The failed call was not sent again'; end if;
  call := public.claim_api_callback(30);
  if (call #>> '{callback,attempts}')::integer <> 1 then raise exception 'A call sent again goes on from its old attempts'; end if;
  perform public.replace_api_callback_secret(shop.id, 'whsec_' || repeat('B', 43) || '=');
  perform public.record_api_callback(call #>> '{callback,id}', false, 500, 'Answered 500', 10, now());
  call := public.claim_api_callback(30);
  if call ->> 'previous_secret' <> secret or call ->> 'secret' = secret then raise exception 'The secret before no longer signs'; end if;
  perform public.record_api_callback(call #>> '{callback,id}', false, 500, 'Answered 500', 10, now() + interval '1 hour');
  update public.api_customers set callback_failing_since = now() - interval '25 hours' where id = shop.id;
  if jsonb_array_length(public.claim_api_warnings() -> 'silent') <> 1 or jsonb_array_length(public.claim_api_warnings() -> 'silent') <> 0 then
    raise exception 'A silent server is not told of once';
  end if;

  -- No answer in thirty days: the credit goes back, and the number sent again starts afresh under its id.
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0002', '{"reference":"order-2","postcode":"8002"}')));
  parcel := jsonb_populate_record(null::public.api_parcels, answer #> '{results,0,parcel}');
  spot := (answer ->> 'left')::integer;
  parcel := public.record_api_check(parcel.id, parcel.version, now(), true, false, null, null, 'not_found');
  if parcel.credit <> 'returned' or public.api_credits_left(shop.id) <> spot + 1 or parcel.next_check_at is not null then
    raise exception 'A parcel never found kept its credit: %', to_jsonb(parcel);
  end if;
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0002')));
  if answer #>> '{results,0,outcome}' <> 'created' or answer #>> '{results,0,parcel,id}' <> parcel.id
      or (answer #>> '{results,0,parcel,version}')::integer <> parcel.version + 1 or (answer ->> 'left')::integer <> spot
      or answer #>> '{results,0,parcel,reference}' <> 'order-2' or answer #>> '{results,0,parcel,postcode}' <> '8002' then
    raise exception 'The number sent again did not start afresh: %', answer;
  end if;

  -- Each of a batch answers on its own: a package the database refuses costs nothing and stops nothing.
  answer := pg_temp.register(shop.id, jsonb_build_array(
    pg_temp.item('SHOPAPI0003', jsonb_build_object('package', jsonb_build_object('tracking_number', 'SHOPAPI0003', 'carrier', 'dhl', 'dpd_postcode', '!'))),
    pg_temp.item('SHOPAPI0004'), pg_temp.item('SHOPAPI0004', '{"reference":"order-4"}')));
  if (select string_agg(value ->> 'outcome', ',' order by ordinality) from jsonb_array_elements(answer -> 'results') with ordinality)
      <> 'invalid,created,updated' or (answer ->> 'left')::integer <> spot - 1 then
    raise exception 'The batch answers otherwise: %', answer;
  end if;

  -- A postcode changed again and again is no way to have a carrier asked without end.
  for spot in 1..12 loop
    answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0004', jsonb_build_object('postcode', 1000 + spot))));
  end loop;
  if answer #>> '{results,0,outcome}' <> 'input_limit' then raise exception 'Postcodes can be tried without end'; end if;
  answer := pg_temp.register(shop.id, jsonb_build_array(pg_temp.item('SHOPAPI0005')), 3);
  if answer #>> '{results,0,outcome}' <> 'month_limit' then raise exception 'The month''s limit does not hold: %', answer; end if;

  -- The warnings at a fifth and a twentieth of the pack, then none left: only new parcels are refused.
  update public.api_credit_packs set remaining = 11 where customer_id = other.id;
  perform pg_temp.register(other.id, jsonb_build_array(pg_temp.item('SHOPAPI0101')));
  if public.claim_api_warnings() #>> '{low,0,level}' <> '20' then raise exception 'No warning at a fifth'; end if;
  perform pg_temp.register(other.id, jsonb_build_array(pg_temp.item('SHOPAPI0102')));
  if jsonb_array_length(public.claim_api_warnings() -> 'low') <> 0 then raise exception 'The warning came twice'; end if;
  update public.api_credit_packs set remaining = 1 where customer_id = other.id;
  answer := pg_temp.register(other.id, jsonb_build_array(pg_temp.item('SHOPAPI0103'), pg_temp.item('SHOPAPI0104'), pg_temp.item('SHOPAPI0103')));
  if (select string_agg(value ->> 'outcome', ',' order by ordinality) from jsonb_array_elements(answer -> 'results') with ordinality)
      <> 'created,no_credit,existing' or public.claim_api_warnings() #>> '{low,0,level}' <> '5' then
    raise exception 'An empty pack answers otherwise: %', answer;
  end if;
  -- A pack bought is taken after the one that expires first, and its payment told twice gives it once.
  pack := public.grant_api_pack(other.id, 500, 'purchase', 2900, 'eur', 'pay_1');
  if (public.grant_api_pack(other.id, 500, 'purchase', 2900, 'eur', 'pay_1')).id <> pack.id or public.api_credits_left(other.id) <> 500 then
    raise exception 'One payment gave two packs';
  end if;
  update public.api_credit_packs set remaining = 1 where customer_id = other.id and source = 'free';
  update public.api_credit_packs set expires_at = expires_at - interval '1 day' where customer_id = other.id and source = 'free';
  perform pg_temp.register(other.id, jsonb_build_array(pg_temp.item('SHOPAPI0105')));
  if (select remaining from public.api_credit_packs where id = pack.id) <> 500 then raise exception 'The newer pack was used first'; end if;
  update public.api_credit_packs set expires_at = now() where id = pack.id;
  if public.api_credits_left(other.id) <> 0 then raise exception 'An expired pack still counts'; end if;

  -- Test parcels take no credit and no package, and the one that asks for a postcode is answered by sending it again.
  answer := pg_temp.register(other.id, jsonb_build_array(pg_temp.item('PEEK-TEST-POSTCODE', '{"test":"postcode"}')));
  parcel := jsonb_populate_record(null::public.api_parcels, answer #> '{results,0,parcel}');
  if answer #>> '{results,0,outcome}' <> 'created' or parcel.package_id is not null or parcel.credit <> 'none' then raise exception 'A test parcel is a real one'; end if;
  answer := pg_temp.register(other.id, jsonb_build_array(pg_temp.item('PEEK-TEST-POSTCODE', '{"test":"postcode","postcode":"8001"}')));
  if answer #>> '{results,0,outcome}' <> 'updated' or answer #>> '{results,0,parcel,id}' <> parcel.id then raise exception 'The test postcode went nowhere: %', answer; end if;
  select * into due from public.claim_api_check(true, 60);
  if due.id <> parcel.id then raise exception 'The test parcel was not claimed apart'; end if;

  if public.take_api_carrier_check('fedex', 2, 60) is not null or public.take_api_carrier_check('fedex', 2, 60) not between now() and now() + interval '61 seconds'
      or public.take_api_carrier_check('fedex', 2) is not null
      or public.take_api_carrier_check('fedex', 2) <> ((now() at time zone 'UTC')::date + 1)::timestamp at time zone 'UTC'
      or public.take_api_carrier_check('imile', null, 20) is not null or public.take_api_carrier_check('imile', null, 20) is null then
    raise exception 'A carrier is asked more often than it bears';
  end if;

  -- What is over goes: a parcel a month after its end, a test parcel after a day, a call after a week.
  update public.api_parcels set ended = 'delivered', ended_at = now() - interval '31 days' where number_key = 'SHOPAPI0001';
  update public.api_parcels set created_at = now() - interval '25 hours' where test is not null;
  if public.purge_api_data() <> 2 then raise exception 'Other parcels were deleted than the two that are over'; end if;
  if exists (select 1 from public.packages where tracking_number = 'SHOPAPI0001')
      or exists (select 1 from public.api_callbacks) then
    raise exception 'A parcel over for a month is still there';
  end if;
end;
$$;

reset role;

do $$
declare
  shop uuid;
begin
  -- Peek's own lists know nothing of a shop's parcels.
  update public.packages set sync_status = 'error' where api_customer_id is not null;
  update public.packages set created_at = now() - interval '4 days', carrier_named_by = 'format', unrecognized_number = 'automatic',
    carrier_data = '{"collect_by":"2027-01-10"}' where api_customer_id is not null;
  if exists (select 1 from metrics.carrier_named_days) or exists (select 1 from metrics.unrecognized_number_weeks)
      or exists (select 1 from metrics.last_days_to_collect) then
    raise exception 'A shop''s parcels count among the readers''';
  end if;
  perform metrics.record_goals((now() at time zone 'UTC')::date);
  if exists (select 1 from private.tracking_gaps as gap join public.packages as package on package.id = gap.package_id
      where package.api_customer_id is not null) then
    raise exception 'A shop''s parcel is listed among the gaps';
  end if;
  if (select registered from metrics.shop_api_days) is distinct from (select sum(registered)::integer from public.api_usage_days) then
    raise exception 'The dashboard counts other parcels';
  end if;
  begin
    update public.packages set one_off = true where tracking_number = 'SHOPAPI0004';
    raise exception 'A shop''s parcel became a lookup';
  exception when check_violation then null;
  end;

  -- An account deleted takes its shop, keys, parcels and packages along.
  delete from auth.users where id = '5c000000-0000-4000-8000-000000000001';
  if exists (select 1 from public.packages where tracking_number = 'SHOPAPI0004')
      or (select count(*) from public.api_customers) <> 1 then
    raise exception 'A deleted account left its shop behind';
  end if;
end;
$$;

rollback;
