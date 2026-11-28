\set ON_ERROR_STOP on
-- What a forwarded email said about its parcel: written by the server alone, for the account's own parcel while its
-- address takes notes; read by the owner alone; removed by the owner for good; kept when two legs link; gone with
-- the parcel. The owner's own note is never touched.
begin;

insert into auth.users (id, email, is_anonymous) values
  ('e2000000-0000-4000-8000-000000000001', 'email-note-owner@example.test', false),
  ('e2000000-0000-4000-8000-000000000002', 'email-note-other@example.test', false);
insert into public.packages (id, user_id, tracking_number, carrier, label) values
  ('e2000000-0000-4000-8000-000000000011', 'e2000000-0000-4000-8000-000000000001', 'EMAILNOTE0001', 'unknown', 'Socks'),
  ('e2000000-0000-4000-8000-000000000012', 'e2000000-0000-4000-8000-000000000001', 'EMAILNOTE0002', 'unknown', ''),
  ('e2000000-0000-4000-8000-000000000013', 'e2000000-0000-4000-8000-000000000001', 'EMAILNOTE0003', 'unknown', ''),
  ('e2000000-0000-4000-8000-000000000021', 'e2000000-0000-4000-8000-000000000002', 'EMAILNOTE0004', 'unknown', '');
insert into private.inbound_mailboxes (user_id, token) values
  ('e2000000-0000-4000-8000-000000000001', 'emailnoteaaaaaaa'),
  ('e2000000-0000-4000-8000-000000000002', 'emailnotebbbbbbb');

do $$
begin
  if not (select relrowsecurity from pg_class where oid = 'public.package_email_notes'::regclass) then
    raise exception 'package_email_notes is not under row-level security';
  end if;
  if has_table_privilege('anon', 'public.package_email_notes', 'SELECT')
      or has_table_privilege('authenticated', 'public.package_email_notes', 'INSERT,UPDATE,DELETE,TRUNCATE') then
    raise exception 'A client role may write or read past its policy';
  end if;
  if has_function_privilege('authenticated', 'public.set_package_email_note(uuid,uuid,jsonb)', 'EXECUTE')
      or has_function_privilege('anon', 'public.set_package_email_note(uuid,uuid,jsonb)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.set_inbound_mailbox_email_notes(uuid,boolean)', 'EXECUTE')
      or has_function_privilege('anon', 'public.remove_package_email_note(uuid)', 'EXECUTE') then
    raise exception 'A client may write notes from emails or switch them';
  end if;
  if (select (private.inbound_mailbox_json(m) ->> 'email_notes')::boolean is not true
      from private.inbound_mailboxes m where user_id = 'e2000000-0000-4000-8000-000000000001') then
    raise exception 'Notes from emails start on';
  end if;
end;
$$;

-- The server writes for the account's own parcel only, and the owner's note stays as it was.
insert into public.package_notes (package_id, user_id, body)
values ('e2000000-0000-4000-8000-000000000011', 'e2000000-0000-4000-8000-000000000001', 'My own words');
do $$
begin
  if not public.set_package_email_note('e2000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000011',
      '{"items":[{"name":"Example socks","quantity":2}]}') then
    raise exception 'The server could not write the owner''s parcel';
  end if;
  if public.set_package_email_note('e2000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000021',
      '{"items":[{"name":"Example socks","quantity":2}]}') then
    raise exception 'The server wrote another account''s parcel';
  end if;
  if (select body from public.package_notes where package_id = 'e2000000-0000-4000-8000-000000000011') <> 'My own words' then
    raise exception 'The owner''s note changed';
  end if;
  begin
    perform public.set_package_email_note('e2000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000012', '[]');
    raise exception 'A note that is no object was taken';
  exception when sqlstate '22023' then null;
  end;
end;
$$;

-- The owner reads its own, another account nothing.
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e2000000-0000-4000-8000-000000000002', true);
do $$
begin
  if exists (select 1 from public.package_email_notes) then
    raise exception 'Another account reads the owner''s notes from emails';
  end if;
  if public.remove_package_email_note('e2000000-0000-4000-8000-000000000011') then
    raise exception 'Another account removed the owner''s note from emails';
  end if;
end;
$$;
select set_config('request.jwt.claim.sub', 'e2000000-0000-4000-8000-000000000001', true);
do $$
begin
  if (select note -> 'items' -> 0 ->> 'name' from public.package_email_notes
      where package_id = 'e2000000-0000-4000-8000-000000000011') is distinct from 'Example socks' then
    raise exception 'The owner does not read its note from emails';
  end if;
  -- Removed, it keeps no text and is no longer read.
  if not public.remove_package_email_note('e2000000-0000-4000-8000-000000000011') then
    raise exception 'The owner could not remove its note from emails';
  end if;
  if exists (select 1 from public.package_email_notes where package_id = 'e2000000-0000-4000-8000-000000000011') then
    raise exception 'A removed note from emails is still read';
  end if;
end;
$$;
reset role;

do $$
begin
  if (select note from public.package_email_notes where package_id = 'e2000000-0000-4000-8000-000000000011') <> '{}'::jsonb then
    raise exception 'A removed note from emails kept its text';
  end if;
  -- A later email brings it back never.
  if public.set_package_email_note('e2000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000011',
      '{"items":[{"name":"Example mug","quantity":1}]}') then
    raise exception 'A later email brought back a removed note';
  end if;
  -- Switched off, nothing is written.
  if (public.set_inbound_mailbox_email_notes('e2000000-0000-4000-8000-000000000001', false) ->> 'email_notes')::boolean then
    raise exception 'The switch did not answer off';
  end if;
  if public.set_package_email_note('e2000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000012',
      '{"returnDays":30,"items":[]}') then
    raise exception 'A note was written with the switch off';
  end if;
  perform public.set_inbound_mailbox_email_notes('e2000000-0000-4000-8000-000000000001', true);
  begin
    perform public.set_inbound_mailbox_email_notes('e2000000-0000-4000-8000-000000000001', null);
    raise exception 'A null choice was taken';
  exception when sqlstate '22023' then null;
  end;
end;
$$;

-- Two legs keep the original's note when the delivery leg has none; the parcel takes it along when it goes.
do $$
begin
  perform public.set_package_email_note('e2000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000012',
    '{"returnDays":30,"items":[]}');
  perform public.link_package_tracking('e2000000-0000-4000-8000-000000000012', 'e2000000-0000-4000-8000-000000000013');
  if (select (note ->> 'returnDays')::integer from public.package_email_notes
      where package_id = 'e2000000-0000-4000-8000-000000000013') is distinct from 30 then
    raise exception 'Linking the legs lost the note from emails';
  end if;
  delete from public.packages where id = 'e2000000-0000-4000-8000-000000000013';
  if exists (select 1 from public.package_email_notes where package_id = 'e2000000-0000-4000-8000-000000000013') then
    raise exception 'A deleted parcel kept its note from emails';
  end if;
end;
$$;

rollback;
