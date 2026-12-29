\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values
 ('e9100000-0000-4000-8000-000000000001', 'kept-one@example.test'),
 ('e9100000-0000-4000-8000-000000000002', 'kept-two@example.test'),
 ('e9100000-0000-4000-8000-000000000003', 'kept-three@example.test');
do $$
declare
  role_name text;
  function_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    foreach function_name in array array['public.keep_inbound_mail(uuid,text)', 'public.keep_ignored_inbound_mail(uuid,text,text)',
        'public.forget_old_inbound_mail()', 'public.kept_inbound_mail(bigint)'] loop
      if has_function_privilege(role_name, function_name, 'EXECUTE') then
        raise exception '% must be server-only', function_name;
      end if;
    end loop;
    if has_table_privilege(role_name, 'private.inbound_mail_kept', 'SELECT,INSERT,UPDATE,DELETE')
        or has_table_privilege(role_name, 'private.inbound_mail_ignored', 'SELECT,INSERT,UPDATE,DELETE') then
      raise exception 'Kept emails must be server-only';
    end if;
  end loop;
  if not has_function_privilege('service_role', 'public.keep_inbound_mail(uuid,text)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.keep_ignored_inbound_mail(uuid,text,text)', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.forget_old_inbound_mail()', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.kept_inbound_mail(bigint)', 'EXECUTE') then
    raise exception 'The server must reach the kept emails';
  end if;
  if not (select bool_and(relrowsecurity) from pg_class
      where oid in ('private.inbound_mail_kept'::regclass, 'private.inbound_mail_ignored'::regclass)) then
    raise exception 'Kept emails must have row level security on';
  end if;
end;
$$;

set local role service_role;
do $$
declare
  one constant uuid := 'e9100000-0000-4000-8000-000000000001';
  two constant uuid := 'e9100000-0000-4000-8000-000000000002';
  three constant uuid := 'e9100000-0000-4000-8000-000000000003';
  email constant text := encode(convert_to(E'From: shop@example.test\r\nSubject: Shipped\r\n\r\nTracking: 1Z999AA10123456784', 'UTF8'), 'base64');
  invalid text;
begin
  perform public.open_inbound_mailbox(one, 'ffffffffffffffff', true);
  perform public.open_inbound_mailbox(two, 'gggggggggggggggg', true);
  if not public.keep_inbound_mail(one, email) or not public.keep_inbound_mail(one, email) or not public.keep_inbound_mail(two, email) then
    raise exception 'An email to an address was not kept';
  end if;
  -- An account without an address keeps nothing: one that turned it off as the email came.
  if public.keep_inbound_mail(three, email) then raise exception 'An email was kept for an account without an address'; end if;
  foreach invalid in array array['', '!!!not base64!!!', repeat('A', 1398108)] loop
    begin
      perform public.keep_inbound_mail(one, invalid);
      raise exception 'An invalid email was kept: % characters', char_length(invalid);
    exception when invalid_parameter_value then null;
    end;
  end loop;
  -- The two new outcomes are recorded.
  perform public.record_inbound_mail(one, 'named', 0, null, null, 'Example Shop');
  perform public.record_inbound_mail(one, 'delivered', 0, null, null, 'Example Shop');
  if public.inbound_mailbox(one)->>'last_result' <> 'delivered' or public.inbound_mailbox(one)->'recent'->1->>'result' <> 'named' then
    raise exception 'The new outcomes were not recorded: %', public.inbound_mailbox(one);
  end if;
  begin
    perform public.record_inbound_mail(one, 'unknown', 0);
    raise exception 'An unknown outcome was recorded';
  exception when invalid_parameter_value then null;
  end;
end;
$$;
reset role;

-- The maintainer's re-read: the server reads a kept email by its id, as it came, with its account and when it came.
select set_config('kept.first', (select min(id) from private.inbound_mail_kept)::text, true);
set local role service_role;
do $$
declare
  kept jsonb := public.kept_inbound_mail(current_setting('kept.first')::bigint);
begin
  if kept->>'user_id' <> 'e9100000-0000-4000-8000-000000000001' or (kept->>'received_at')::timestamptz > now()
      or convert_from(decode(kept->>'raw', 'base64'), 'UTF8') not like E'From: shop@example.test\r\nSubject: Shipped%' then
    raise exception 'The kept email was not read as it came: %', kept - 'raw';
  end if;
  if public.kept_inbound_mail(current_setting('kept.first')::bigint + 1000000) is not null then
    raise exception 'An id with no kept email read one';
  end if;
end;
$$;
reset role;

do $$
declare
  one constant uuid := 'e9100000-0000-4000-8000-000000000001';
begin
  if (select count(*) from private.inbound_mail_kept where user_id = one) <> 2
      or not exists (select 1 from private.inbound_mail_kept where user_id = one and convert_from(raw, 'UTF8') like '%Subject: Shipped%') then
    raise exception 'The email was not kept as received';
  end if;
  begin
    insert into private.inbound_mail_kept (user_id, raw) values (one, '\x');
    raise exception 'An empty email was kept';
  exception when check_violation then null;
  end;
  update private.inbound_mail_kept set received_at = now() - interval '30 days 1 minute'
  where id = (select min(id) from private.inbound_mail_kept where user_id = one);
  -- One kept for 29 days stays.
  update private.inbound_mail_kept set received_at = now() - interval '29 days'
  where id = (select max(id) from private.inbound_mail_kept where user_id = one);
end;
$$;

-- The sweep deletes what is over 30 days old, and only that.
set local role service_role;
do $$
begin
  if public.forget_old_inbound_mail() <> 1 or public.forget_old_inbound_mail() <> 0 then
    raise exception 'The sweep did not delete exactly the email over 30 days old';
  end if;
end;
$$;
reset role;
do $$
begin
  if (select count(*) from private.inbound_mail_kept) <> 2 then
    raise exception 'The sweep deleted an email under 30 days old';
  end if;
end;
$$;

-- An account keeps its newest 100 emails at most.
set local role service_role;
do $$
declare
  two constant uuid := 'e9100000-0000-4000-8000-000000000002';
  email constant text := encode(convert_to(E'Subject: Shipped\r\n\r\nmore', 'UTF8'), 'base64');
begin
  for i in 1..101 loop
    perform public.keep_inbound_mail(two, email);
  end loop;
end;
$$;
reset role;
do $$
begin
  if (select count(*) from private.inbound_mail_kept where user_id = 'e9100000-0000-4000-8000-000000000002') <> 100
      or exists (select 1 from private.inbound_mail_kept where user_id = 'e9100000-0000-4000-8000-000000000002'
        and convert_from(raw, 'UTF8') like '%Tracking:%') then
    raise exception 'An account kept more than its newest 100 emails';
  end if;
end;
$$;

-- Ignored emails are kept apart, under the same rules: they never push out a shipping email, an id names one email
-- across both, and they go with the address.
set local role service_role;
do $$
declare
  one constant uuid := 'e9100000-0000-4000-8000-000000000001';
  three constant uuid := 'e9100000-0000-4000-8000-000000000003';
  email constant text := encode(convert_to(E'From: news@example.test\r\nSubject: This week''s offers\r\n\r\nHello', 'UTF8'), 'base64');
  invalid text;
begin
  if public.keep_ignored_inbound_mail(three, email, 'subject') then
    raise exception 'An ignored email was kept for an account without an address';
  end if;
  for i in 1..101 loop
    if not public.keep_ignored_inbound_mail(one, email, 'subject') then raise exception 'An ignored email was not kept'; end if;
  end loop;
  foreach invalid in array array['', '!!!not base64!!!', repeat('A', 1398108)] loop
    begin
      perform public.keep_ignored_inbound_mail(one, invalid, 'subject');
      raise exception 'An invalid ignored email was kept: % characters', char_length(invalid);
    exception when invalid_parameter_value then null;
    end;
  end loop;
  begin
    perform public.keep_ignored_inbound_mail(one, email, 'whim');
    raise exception 'An email ignored for no known reason was kept';
  exception when invalid_parameter_value then null;
  end;
end;
$$;
reset role;
do $$
declare
  one constant uuid := 'e9100000-0000-4000-8000-000000000001';
begin
  if (select count(*) from private.inbound_mail_ignored where user_id = one) <> 100 then
    raise exception 'An account kept more than its newest 100 ignored emails';
  end if;
  if (select count(*) from private.inbound_mail_kept where user_id = one) <> 1 then
    raise exception 'An ignored email pushed out a shipping one';
  end if;
  if exists (select 1 from private.inbound_mail_ignored join private.inbound_mail_kept using (id)) then
    raise exception 'One id names two emails';
  end if;
  update private.inbound_mail_ignored set received_at = now() - interval '30 days 1 minute'
  where id = (select min(id) from private.inbound_mail_ignored);
  perform set_config('kept.ignored', (select max(id) from private.inbound_mail_ignored)::text, true);
end;
$$;
set local role service_role;
do $$
declare
  kept jsonb := public.kept_inbound_mail(current_setting('kept.ignored')::bigint);
begin
  if kept->>'user_id' is distinct from 'e9100000-0000-4000-8000-000000000001'
      or convert_from(decode(kept->>'raw', 'base64'), 'UTF8') not like 'From: news@example.test%' then
    raise exception 'An ignored email was not read as it came: %', kept - 'raw';
  end if;
  if public.forget_old_inbound_mail() <> 1 or public.forget_old_inbound_mail() <> 0 then
    raise exception 'The sweep did not delete exactly the ignored email over 30 days old';
  end if;
end;
$$;
reset role;

-- Turning the address off deletes its emails, and only its own; deleting the account deletes the rest.
set local role service_role;
do $$
begin
  if not public.close_inbound_mailbox('e9100000-0000-4000-8000-000000000001') then raise exception 'The address was not closed'; end if;
  if public.close_inbound_mailbox('e9100000-0000-4000-8000-000000000003') then raise exception 'An account without an address closed one'; end if;
end;
$$;
reset role;
savepoint mailbox_cascade;
do $$
begin
  delete from private.inbound_mailboxes where user_id = 'e9100000-0000-4000-8000-000000000002';
  if exists (select 1 from private.inbound_mail_kept) then
    raise exception 'An email outlived its mailbox';
  end if;
end;
$$;
rollback to mailbox_cascade;
do $$
begin
  if exists (select 1 from private.inbound_mail_kept where user_id = 'e9100000-0000-4000-8000-000000000001') then
    raise exception 'Turning the address off kept its emails';
  end if;
  if exists (select 1 from private.inbound_mail_ignored) then
    raise exception 'Turning the address off kept its ignored emails';
  end if;
  if not exists (select 1 from private.inbound_mail_kept where user_id = 'e9100000-0000-4000-8000-000000000002') then
    raise exception 'Turning one address off deleted another''s emails';
  end if;
  delete from auth.users where id = 'e9100000-0000-4000-8000-000000000002';
  if exists (select 1 from private.inbound_mail_kept) then
    raise exception 'An email outlived its account';
  end if;
end;
$$;
rollback;
\echo kept inbound mail assertions passed
