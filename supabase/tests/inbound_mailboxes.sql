\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values
 ('e9000000-0000-4000-8000-000000000001', 'inbox-one@example.test'),
 ('e9000000-0000-4000-8000-000000000002', 'inbox-two@example.test');
do $$
declare
  role_name text;
  function_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    foreach function_name in array array[
      'public.inbound_mailbox(uuid)', 'public.open_inbound_mailbox(uuid,text,boolean)', 'public.close_inbound_mailbox(uuid)',
      'public.inbound_mailbox_owner(text)', 'public.claim_inbound_mail(uuid,integer,integer)',
      'public.claim_received_inbound_mail(uuid,integer)',
      'public.record_inbound_mail(uuid,text,integer,text,text,text,text,text)'
    ] loop
      if has_function_privilege(role_name, function_name, 'EXECUTE') then
        raise exception '% must be server-only', function_name;
      end if;
    end loop;
    if has_table_privilege(role_name, 'private.inbound_mailboxes', 'SELECT,INSERT,UPDATE,DELETE')
        or has_table_privilege(role_name, 'private.inbound_mail_days', 'SELECT,INSERT,UPDATE,DELETE')
        or has_table_privilege(role_name, 'private.inbound_mail_hours', 'SELECT,INSERT,UPDATE,DELETE') then
      raise exception 'Forwarding addresses must be server-only';
    end if;
  end loop;
end;
$$;
set local role service_role;
do $$
declare
  one constant uuid := 'e9000000-0000-4000-8000-000000000001';
  two constant uuid := 'e9000000-0000-4000-8000-000000000002';
  mailbox jsonb;
  claim jsonb;
begin
  if public.inbound_mailbox(one) is not null then raise exception 'An account starts without an address'; end if;
  mailbox := public.open_inbound_mailbox(one, 'aaaaaaaaaaaaaaaa', true);
  if mailbox->>'token' <> 'aaaaaaaaaaaaaaaa' or (mailbox->>'used_today')::int <> 0 then
    raise exception 'The address was not opened: %', mailbox;
  end if;
  begin
    perform public.open_inbound_mailbox(two, 'aaaaaaaaaaaaaaaa', true);
    raise exception 'Two accounts got the same token';
  exception when unique_violation then null;
  end;
  begin
    perform public.open_inbound_mailbox(two, 'NOT-A-TOKEN', true);
    raise exception 'A malformed token was taken';
  exception when invalid_parameter_value then null;
  end;

  if public.inbound_mailbox_owner('bbbbbbbbbbbbbbbb') is not null then raise exception 'An unknown token named someone'; end if;
  if public.inbound_mailbox_owner('aaaaaaaaaaaaaaaa') is distinct from one then raise exception 'The token did not name its account'; end if;
  if not (public.claim_inbound_mail(one, 2, 100)->>'allowed')::boolean
      or not (public.claim_inbound_mail(one, 2, 100)->>'allowed')::boolean then
    raise exception 'The first two emails of the day were refused';
  end if;
  claim := public.claim_inbound_mail(one, 2, 100);
  if (claim->>'allowed')::boolean or claim->>'scope' <> 'account' then
    raise exception 'The daily allowance was not enforced: %', claim;
  end if;
  if (public.claim_inbound_mail(two, 0, 100)->>'allowed')::boolean then raise exception 'An allowance of none let an email in'; end if;

  perform public.record_inbound_mail(one, 'confirmation', 0, '123456789', 'https://mail-settings.google.com/mail/vf-example');
  mailbox := public.inbound_mailbox(one);
  if mailbox->>'confirmation_code' <> '123456789' or mailbox->>'last_result' <> 'confirmation' then
    raise exception 'The Gmail confirmation was not kept: %', mailbox;
  end if;
  perform public.record_inbound_mail(one, 'added', 2);
  mailbox := public.inbound_mailbox(one);
  if mailbox->>'confirmation_code' is distinct from '123456789' or (mailbox->>'last_added')::int <> 2 then
    raise exception 'A later email must keep a recent confirmation: %', mailbox;
  end if;
  -- iCloud's code replaces Gmail's, with the mail service it comes from and what the email says.
  perform public.record_inbound_mail(one, 'confirmation', 0, '246810', null, 'Apple', 'icloud', E'Verification code\n246810');
  perform public.record_inbound_mail(one, 'added', 2);
  mailbox := public.inbound_mailbox(one);
  if mailbox->>'confirmation_code' <> '246810' or mailbox->>'confirmation_link' is not null
      or mailbox->>'confirmation_service' is distinct from 'icloud' or mailbox->>'confirmation_text' not like 'Verification code%' then
    raise exception 'iCloud''s code was not kept whole: %', mailbox;
  end if;
  begin
    perform public.record_inbound_mail(one, 'confirmation', 0, '246810', null, 'Apple', 'elsewhere', null);
    raise exception 'A confirmation of an unknown mail service was kept';
  exception when check_violation then null;
  end;
  begin
    perform public.record_inbound_mail(one, 'confirmation', 0, '246810', null, 'Apple', 'icloud', repeat('a', 4001));
    raise exception 'A confirmation of any length was kept';
  exception when check_violation then null;
  end;
  begin
    perform public.record_inbound_mail(one, 'confirmation', 0, null, 'https://example.test/phish');
    raise exception 'A link off Google was kept';
  exception when check_violation then null;
  end;

  mailbox := public.open_inbound_mailbox(one, 'cccccccccccccccc', false);
  if mailbox->>'token' is distinct from 'aaaaaaaaaaaaaaaa' then raise exception 'Setup replaced the address'; end if;

  -- A new address drops the old one and keeps the day's count.
  mailbox := public.open_inbound_mailbox(one, 'cccccccccccccccc', true);
  if (mailbox->>'used_today')::int <> 2 or mailbox->>'last_result' is not null then
    raise exception 'A new address must keep the count and forget the last email: %', mailbox;
  end if;
  if mailbox->>'confirmation_code' is not null or mailbox->>'confirmation_service' is not null or mailbox->>'confirmation_text' is not null then
    raise exception 'A new address must forget the old one''s confirmation: %', mailbox;
  end if;
  if public.inbound_mailbox_owner('aaaaaaaaaaaaaaaa') is not null then
    raise exception 'The old address still names the account';
  end if;

  -- Every address shares the hour's allowance.
  perform public.open_inbound_mailbox(two, 'dddddddddddddddd', true);
  claim := public.claim_inbound_mail(two, 5, 2);
  if (claim->>'allowed')::boolean or claim->>'scope' <> 'overall' then
    raise exception 'The hourly allowance was not enforced: %', claim;
  end if;

  -- Every email an address receives counts against an allowance of its own, read or not; only one read is used.
  if not public.claim_received_inbound_mail(two, 2) or not public.claim_received_inbound_mail(two, 2)
      or public.claim_received_inbound_mail(two, 2) or public.claim_received_inbound_mail(one, 0) then
    raise exception 'The allowance of emails received was not enforced';
  end if;
  if (public.inbound_mailbox(two)->>'used_today')::int <> 0 then
    raise exception 'An email received but not read was counted as used';
  end if;
  if not (public.claim_inbound_mail(two, 5, 100)->>'allowed')::boolean then
    raise exception 'An email received was refused the allowance of emails read';
  end if;
  if (public.inbound_mailbox(two)->>'used_today')::int <> 1 then
    raise exception 'An email read after it was received was not counted as used';
  end if;

  if not public.close_inbound_mailbox(one) then raise exception 'The address was not closed'; end if;
end;
$$;
do $$
declare
  one constant uuid := 'e9000000-0000-4000-8000-000000000001';
  mailbox jsonb;
begin
  if public.inbound_mailbox(one) is not null or public.inbound_mailbox_owner('cccccccccccccccc') is not null then
    raise exception 'A closed address must name nobody';
  end if;
  -- Turning the setting off and on again gives no new allowance.
  mailbox := public.open_inbound_mailbox(one, 'eeeeeeeeeeeeeeee', true);
  if (mailbox->>'used_today')::int <> 2 or (public.claim_inbound_mail(one, 2, 100)->>'allowed')::boolean then
    raise exception 'Turning the address off and on reset the day''s count: %', mailbox;
  end if;
end;
$$;
reset role;
do $$
begin
  if (select received from private.inbound_mail_days where user_id = 'e9000000-0000-4000-8000-000000000002') <> 2 then
    raise exception 'Reading an email counted it as received again';
  end if;
end;
$$;

-- A later email drops a confirmation older than the three days it is shown.
do $$
declare
  one constant uuid := 'e9000000-0000-4000-8000-000000000001';
begin
  perform public.record_inbound_mail(one, 'confirmation', 0, '123456789', 'https://mail-settings.google.com/mail/vf-example', '', 'gmail', 'Said');
  update private.inbound_mailboxes set confirmation_at = now() - interval '4 days' where user_id = one;
  perform public.record_inbound_mail(one, 'none', 0);
  if exists (select 1 from private.inbound_mailboxes where user_id = one
      and (confirmation_code is not null or confirmation_link is not null or confirmation_service is not null
        or confirmation_text is not null or confirmation_at is not null)) then
    raise exception 'A later email must clear a confirmation older than three days';
  end if;
end;
$$;

-- The mailbox keeps what its last twenty emails did, newest first, and one line for emails refused in a row.
do $$
declare
  one constant uuid := 'e9000000-0000-4000-8000-000000000001';
  recent jsonb;
begin
  update private.inbound_mailboxes set recent = '[]' where user_id = one;
  for sent in 1..22 loop
    perform public.record_inbound_mail(one, 'added', 1, null, null, 'Shop ' || sent);
  end loop;
  perform public.record_inbound_mail(one, 'limited', 0);
  perform public.record_inbound_mail(one, 'limited', 0);
  recent := public.inbound_mailbox(one)->'recent';
  if jsonb_array_length(recent) <> 20 or recent->0->>'result' <> 'limited' or recent->0->>'sender' <> ''
      or recent->1->>'sender' <> 'Shop 22' or recent->1->>'added' <> '1' or recent->1->>'at' is null
      or recent->19->>'sender' <> 'Shop 4' then
    raise exception 'The last emails were not kept as expected: %', recent;
  end if;
end;
$$;

-- A run of ignored emails takes one line, the newest one's sender; the next shipping email starts a new line.
do $$
declare
  one constant uuid := 'e9000000-0000-4000-8000-000000000001';
  recent jsonb;
begin
  update private.inbound_mailboxes set recent = '[]' where user_id = one;
  perform public.record_inbound_mail(one, 'added', 1, null, null, 'Example Shop');
  perform public.record_inbound_mail(one, 'ignored', 0, null, null, 'Newsletter One');
  perform public.record_inbound_mail(one, 'ignored', 0, null, null, 'Newsletter Two');
  recent := public.inbound_mailbox(one)->'recent';
  if jsonb_array_length(recent) <> 2 or recent->0->>'result' <> 'ignored' or recent->0->>'sender' <> 'Newsletter Two'
      or recent->1->>'sender' <> 'Example Shop' or public.inbound_mailbox(one)->>'last_result' <> 'ignored' then
    raise exception 'Ignored emails were not folded into one line: %', recent;
  end if;
  perform public.record_inbound_mail(one, 'known', 0, null, null, 'Example Post');
  perform public.record_inbound_mail(one, 'ignored', 0, null, null, 'Newsletter Three');
  recent := public.inbound_mailbox(one)->'recent';
  if jsonb_array_length(recent) <> 4 or recent->0->>'sender' <> 'Newsletter Three' or recent->1->>'result' <> 'known' then
    raise exception 'An ignored email after a shipping one did not start a new line: %', recent;
  end if;
end;
$$;

-- An email whose shop link started a wait for the shop takes its own line, as the shop it came from.
do $$
declare
  one constant uuid := 'e9000000-0000-4000-8000-000000000001';
  recent jsonb;
begin
  perform public.record_inbound_mail(one, 'waiting', 0, null, null, 'Example Shop');
  recent := public.inbound_mailbox(one)->'recent';
  if recent->0->>'result' <> 'waiting' or recent->0->>'sender' <> 'Example Shop'
      or public.inbound_mailbox(one)->>'last_result' <> 'waiting' then
    raise exception 'An email that started a wait was not logged as one: %', recent;
  end if;
end;
$$;

-- A mail service's notices that its rules now forward, one for each rule, are one line, the newest.
do $$
declare
  one constant uuid := 'e9000000-0000-4000-8000-000000000001';
  recent jsonb;
  lines integer;
begin
  lines := jsonb_array_length(public.inbound_mailbox(one)->'recent');
  perform public.record_inbound_mail(one, 'forwarding', 0, null, null, 'Example Mail');
  perform public.record_inbound_mail(one, 'forwarding', 0, null, null, 'Example Mail');
  recent := public.inbound_mailbox(one)->'recent';
  if jsonb_array_length(recent) <> lines + 1 or recent->0->>'result' <> 'forwarding' or recent->0->>'sender' <> 'Example Mail'
      or public.inbound_mailbox(one)->>'last_result' <> 'forwarding' then
    raise exception 'A mail service''s forwarding notices were not folded into one line: %', recent;
  end if;
  perform public.record_inbound_mail(one, 'ignored', 0, null, null, 'Newsletter Four');
  recent := public.inbound_mailbox(one)->'recent';
  if recent->0->>'result' <> 'ignored' or recent->1->>'result' <> 'forwarding' then
    raise exception 'An ignored email took a forwarding notice''s line: %', recent;
  end if;
end;
$$;

-- A new day gives a new allowance, and the first email of an hour forgets counts of over a week ago.
update private.inbound_mail_days set day = day - 1;
insert into private.inbound_mail_days (user_id, day, used)
values ('e9000000-0000-4000-8000-000000000002', (now() at time zone 'UTC')::date - 8, 1);
delete from private.inbound_mail_hours;
set local role service_role;
do $$
begin
  if not (public.claim_inbound_mail('e9000000-0000-4000-8000-000000000001', 2, 100)->>'allowed')::boolean then
    raise exception 'A new day must start a new count';
  end if;
end;
$$;
reset role;
do $$
begin
  if exists (select 1 from private.inbound_mail_days where day < (now() at time zone 'UTC')::date - 7) then
    raise exception 'A count of over a week ago was kept';
  end if;
end;
$$;

-- Deleting an account deletes its address and its counts.
delete from auth.users where id = 'e9000000-0000-4000-8000-000000000001';
do $$
begin
  if exists (select 1 from private.inbound_mailboxes where user_id = 'e9000000-0000-4000-8000-000000000001')
      or exists (select 1 from private.inbound_mail_days where user_id = 'e9000000-0000-4000-8000-000000000001') then
    raise exception 'An address outlived its account';
  end if;
end;
$$;
rollback;
\echo inbound mailbox assertions passed
