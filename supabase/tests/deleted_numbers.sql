\set ON_ERROR_STOP on
begin;
-- A parcel deleted for good leaves a hash of each of its numbers, for its account alone, for 90 days: the email path
-- asks for them, and an email that only named such numbers is recorded as `deleted`. Archiving leaves none.
insert into auth.users (id, email) values
 ('e9200000-0000-4000-8000-000000000001', 'deleted-one@example.test'),
 ('e9200000-0000-4000-8000-000000000002', 'deleted-two@example.test');
insert into public.packages (id, user_id, tracking_number, carrier, carrier_data, archived_at) values
 ('e9210000-0000-4000-8000-000000000001', 'e9200000-0000-4000-8000-000000000001', 'DLTDTEST0001', 'unknown',
   '{"original_tracking_number": "DLTDTEST0002"}', null),
 ('e9210000-0000-4000-8000-000000000002', 'e9200000-0000-4000-8000-000000000001', 'DLTDTEST0003', 'unknown', '{}', now()),
 ('e9210000-0000-4000-8000-000000000003', 'e9200000-0000-4000-8000-000000000001', 'DLTDTEST0005', 'unknown', '{}', null),
 ('e9210000-0000-4000-8000-000000000004', 'e9200000-0000-4000-8000-000000000002', 'DLTDTEST0001', 'unknown', '{}', null);
insert into public.package_twin_numbers (package_id, user_id, earlier, later) values
 ('e9210000-0000-4000-8000-000000000001', 'e9200000-0000-4000-8000-000000000001', 'DLTDTEST0001', 'DLTDTEST0004');

do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if has_function_privilege(role_name, 'public.account_deleted_numbers(uuid,text[])', 'EXECUTE') then
      raise exception 'account_deleted_numbers must be server-only';
    end if;
    if has_table_privilege(role_name, 'private.deleted_numbers', 'SELECT,INSERT,UPDATE,DELETE') then
      raise exception 'Deleted numbers must be server-only';
    end if;
  end loop;
  if not has_function_privilege('service_role', 'public.account_deleted_numbers(uuid,text[])', 'EXECUTE') then
    raise exception 'The server must reach the deleted numbers';
  end if;
  if not (select relrowsecurity from pg_class where oid = 'private.deleted_numbers'::regclass) then
    raise exception 'Deleted numbers must have row level security on';
  end if;
end;
$$;

-- The owner deletes one parcel for good, one archived through the older delete, and archives a third.
set local role authenticated;
select set_config('request.jwt.claim.sub', 'e9200000-0000-4000-8000-000000000001', true);
do $$
begin
  if public.delete_owned_package('e9210000-0000-4000-8000-000000000004') then
    raise exception 'Another account''s parcel was deleted';
  end if;
  if not public.delete_owned_package('e9210000-0000-4000-8000-000000000001') then
    raise exception 'The owner could not delete a parcel for good';
  end if;
  if public.delete_owned_archived_package('e9210000-0000-4000-8000-000000000003') then
    raise exception 'The older delete took a parcel that is not archived';
  end if;
  if not public.delete_owned_archived_package('e9210000-0000-4000-8000-000000000002') then
    raise exception 'The older delete did not delete an archived parcel';
  end if;
  if not public.set_owned_package_archived('e9210000-0000-4000-8000-000000000003', true) then
    raise exception 'The owner could not archive a parcel';
  end if;
end;
$$;
reset role;

do $$
declare
  one constant uuid := 'e9200000-0000-4000-8000-000000000001';
  two constant uuid := 'e9200000-0000-4000-8000-000000000002';
begin
  -- Its number, the number it was first added under and its twin's other number, each once (the twin pair's first
  -- number is its own); the archived parcel's number; never the number itself. Earlier tests' deletes keep theirs
  -- under their own users.
  if (select count(*) from private.deleted_numbers where user_id = one) <> 4
      or exists (select 1 from private.deleted_numbers where user_id = two) then
    raise exception 'The deleted parcels'' numbers were not kept once each: %', (select count(*) from private.deleted_numbers where user_id = one);
  end if;
  if exists (select 1 from private.deleted_numbers where position(convert_to('DLTDTEST', 'UTF8') in number_hash) > 0) then
    raise exception 'A deleted number was kept as it is';
  end if;
end;
$$;

set local role service_role;
do $$
declare
  one constant uuid := 'e9200000-0000-4000-8000-000000000001';
  two constant uuid := 'e9200000-0000-4000-8000-000000000002';
  found text[];
begin
  select array_agg(tracking_number order by tracking_number) into found
  from public.account_deleted_numbers(one, array['DLTDTEST0001', 'DLTDTEST0002', 'DLTDTEST0003', 'DLTDTEST0004', 'DLTDTEST0005', 'DLTDTEST0001', '', null]);
  if found is distinct from array['DLTDTEST0001', 'DLTDTEST0002', 'DLTDTEST0003', 'DLTDTEST0004'] then
    raise exception 'The deleted numbers asked for were not found, or an archived one was: %', found;
  end if;
  -- Another account follows the same number: its own delete is its own.
  if exists (select 1 from public.account_deleted_numbers(two, array['DLTDTEST0001'])) then
    raise exception 'One account''s delete counted for another';
  end if;

  -- An email that only named a deleted number is recorded as such.
  perform public.open_inbound_mailbox(one, 'hhhhhhhhhhhhhhhh', true);
  perform public.record_inbound_mail(one, 'deleted', 0, null, null, 'Example Shop');
  if public.inbound_mailbox(one)->>'last_result' <> 'deleted' or public.inbound_mailbox(one)->'recent'->0->>'result' <> 'deleted' then
    raise exception 'An email that named a deleted number was not recorded as deleted: %', public.inbound_mailbox(one);
  end if;
end;
$$;
reset role;

-- A delete 90 days old is forgotten by the scheduled sweep; a newer one stays until then.
update private.deleted_numbers set deleted_at = now() - interval '90 days 1 minute'
where user_id = 'e9200000-0000-4000-8000-000000000001'
  and number_hash = private.deleted_number_hash('e9200000-0000-4000-8000-000000000001', 'DLTDTEST0003');
set local role service_role;
do $$
declare
  one constant uuid := 'e9200000-0000-4000-8000-000000000001';
begin
  if exists (select 1 from public.account_deleted_numbers(one, array['DLTDTEST0003'])) then
    raise exception 'A delete over 90 days old still counted';
  end if;
  perform public.forget_old_inbound_mail();
end;
$$;
reset role;
do $$
begin
  if (select count(*) from private.deleted_numbers where user_id = 'e9200000-0000-4000-8000-000000000001') <> 3 then
    raise exception 'The sweep did not forget exactly the delete over 90 days old';
  end if;
  -- Deleting the account deletes what it remembers.
  delete from auth.users where id = 'e9200000-0000-4000-8000-000000000001';
  if exists (select 1 from private.deleted_numbers where user_id = 'e9200000-0000-4000-8000-000000000001') then
    raise exception 'A deleted account''s numbers were kept';
  end if;
end;
$$;

rollback;
