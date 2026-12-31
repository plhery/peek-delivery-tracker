\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000054', 'account-edits-owner@example.test');
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000055', 'account-edits-other@example.test');
set local role service_role;
do $$
declare
  parcel public.packages;
  changed public.packages;
  done boolean;
begin
  parcel := public.create_account_package('19000000-0000-0000-0000-000000000054', 'XD000000000013', 'Edits fixture', 'xdp', null, 'AB1 2CD');

  -- The server changes the carrier for the account it names, with the owner's own checks.
  if not public.change_account_package_carrier('19000000-0000-0000-0000-000000000054', parcel.id, 'dhl') then
    raise exception 'The owner''s carrier change was refused';
  end if;
  select * into changed from public.packages where id = parcel.id;
  if changed.carrier <> 'dhl' or changed.dpd_postcode is not null or changed.sync_status <> 'pending' then
    raise exception 'The carrier change did not reset the parcel for its new carrier';
  end if;
  if auth.uid() is not null then raise exception 'The named account outlived the call'; end if;

  -- Another account's parcel is not found, and stays as it was.
  done := public.change_account_package_carrier('19000000-0000-0000-0000-000000000055', parcel.id, 'ups');
  if done then
    raise exception 'Another account changed the parcel''s carrier';
  end if;
  if (select carrier from public.packages where id = parcel.id) <> 'dhl' then
    raise exception 'Another account''s carrier change reached the parcel';
  end if;
  begin
    perform public.change_account_package_carrier('19000000-0000-0000-0000-000000000054', parcel.id, 'no-such-carrier');
    raise exception 'An unknown carrier was taken';
  exception when sqlstate '22023' then null;
  end;

  -- Archive and restore, for the owner only. Each call is its own statement, so the check after it reads its change.
  done := public.set_account_package_archived('19000000-0000-0000-0000-000000000054', parcel.id, true);
  if not done or (select archived_at from public.packages where id = parcel.id) is null then
    raise exception 'The owner could not archive the parcel';
  end if;
  done := public.set_account_package_archived('19000000-0000-0000-0000-000000000055', parcel.id, false);
  if done or (select archived_at from public.packages where id = parcel.id) is null then
    raise exception 'Another account restored the parcel';
  end if;
  done := public.set_account_package_archived('19000000-0000-0000-0000-000000000054', parcel.id, false);
  if not done or (select archived_at from public.packages where id = parcel.id) is not null then
    raise exception 'The owner could not restore the parcel';
  end if;
  if auth.uid() is not null then raise exception 'The named account outlived the archive'; end if;

  -- The note, for the owner only: written, replaced, kept from another account, and deleted when blank.
  done := public.set_account_package_note('19000000-0000-0000-0000-000000000054', parcel.id, E'  Gate code 1234\n');
  if not done or (select body from public.package_notes where package_id = parcel.id) <> 'Gate code 1234'
      or (select user_id from public.package_notes where package_id = parcel.id) <> '19000000-0000-0000-0000-000000000054' then
    raise exception 'The owner could not write the note';
  end if;
  done := public.set_account_package_note('19000000-0000-0000-0000-000000000055', parcel.id, 'Mine');
  if done or (select body from public.package_notes where package_id = parcel.id) <> 'Gate code 1234' then
    raise exception 'Another account wrote the note';
  end if;
  begin
    perform public.set_account_package_note('19000000-0000-0000-0000-000000000054', parcel.id, repeat('x', 1001));
    raise exception 'A note past 1,000 characters was taken';
  exception when sqlstate '22023' then null;
  end;
  done := public.set_account_package_note('19000000-0000-0000-0000-000000000054', parcel.id, 'Size 42');
  if not done or (select body from public.package_notes where package_id = parcel.id) <> 'Size 42' then
    raise exception 'The owner could not replace the note';
  end if;
  done := public.set_account_package_note('19000000-0000-0000-0000-000000000054', parcel.id, '  ');
  if not done or exists (select 1 from public.package_notes where package_id = parcel.id) then
    raise exception 'A blank note did not delete it';
  end if;
  if auth.uid() is not null then raise exception 'The named account outlived the note'; end if;

  -- What the emails said goes for the owner alone, and stays gone.
  insert into public.package_email_notes (package_id, user_id, note)
  values (parcel.id, '19000000-0000-0000-0000-000000000054', '{"order": "EX-4821", "pickupCode": "4821"}');
  done := public.remove_account_package_email_note('19000000-0000-0000-0000-000000000055', parcel.id);
  if done or (select removed from public.package_email_notes where package_id = parcel.id) then
    raise exception 'Another account removed what the emails said';
  end if;
  done := public.remove_account_package_email_note('19000000-0000-0000-0000-000000000054', parcel.id);
  if not done or (select (removed, note) from public.package_email_notes where package_id = parcel.id)
      is distinct from (true, '{}'::jsonb) then
    raise exception 'The owner could not remove what the emails said';
  end if;
  if auth.uid() is not null then raise exception 'The named account outlived the removal'; end if;
end;
$$;
reset role;

-- Sharing, for the owner only: a link made, changed, and stopped; another account's call finds no parcel.
set local role service_role;
do $$
declare
  parcel_id uuid := (select id from public.packages where tracking_number = 'XD000000000013');
  made jsonb;
  done boolean;
begin
  made := public.share_account_package('19000000-0000-0000-0000-000000000054', parcel_id, true, null, null);
  if not (made->>'created')::boolean or not (made->>'show_number')::boolean or (made->>'gift')::boolean
      or (select created_by from public.parcel_links where id = made->>'id') <> '19000000-0000-0000-0000-000000000054' then
    raise exception 'The owner could not share the parcel';
  end if;
  made := public.share_account_package('19000000-0000-0000-0000-000000000054', parcel_id, null, true,
    '{"name": null, "note": "Happy birthday", "from": "Sam"}'::jsonb);
  if (made->>'created')::boolean or not (made->>'gift')::boolean or not (made->>'show_number')::boolean
      or made->'gift_words'->>'note' <> 'Happy birthday' then
    raise exception 'The owner could not wrap the link as a gift';
  end if;
  begin
    perform public.share_account_package('19000000-0000-0000-0000-000000000055', parcel_id, true, null, null);
    raise exception 'Another account shared the parcel';
  exception when sqlstate 'P0002' then null;
  end;
  begin
    perform public.stop_account_package_share('19000000-0000-0000-0000-000000000055', parcel_id);
    raise exception 'Another account stopped the sharing';
  exception when sqlstate 'P0002' then null;
  end;
  done := public.stop_account_package_share('19000000-0000-0000-0000-000000000054', parcel_id);
  if not done or exists (select 1 from public.parcel_links where package_id = parcel_id and shared) then
    raise exception 'The owner could not stop sharing';
  end if;
  done := public.stop_account_package_share('19000000-0000-0000-0000-000000000054', parcel_id);
  if done then raise exception 'A parcel no longer shared was stopped again'; end if;
  if auth.uid() is not null then raise exception 'The named account outlived the sharing'; end if;
end;
$$;

-- A file, for the owner only, with the owner's checks: its type is read from its first bytes.
do $$
declare
  parcel_id uuid := (select id from public.packages where tracking_number = 'XD000000000013');
  added jsonb;
begin
  added := public.add_account_package_file('19000000-0000-0000-0000-000000000054', parcel_id, 'receipt.pdf', 'application/pdf',
    encode('%PDF-1.4 fixture'::bytea, 'base64'));
  if added->>'name' <> 'receipt.pdf' or (added->>'size')::integer <> 16
      or (select user_id from public.package_files where id = (added->>'id')::uuid) <> '19000000-0000-0000-0000-000000000054' then
    raise exception 'The owner could not add a file';
  end if;
  begin
    perform public.add_account_package_file('19000000-0000-0000-0000-000000000055', parcel_id, 'mine.pdf', 'application/pdf',
      encode('%PDF-1.4 fixture'::bytea, 'base64'));
    raise exception 'Another account added a file';
  exception when sqlstate 'P0002' then null;
  end;
  begin
    perform public.add_account_package_file('19000000-0000-0000-0000-000000000054', parcel_id, 'photo.png', 'image/png',
      encode('%PDF-1.4 fixture'::bytea, 'base64'));
    raise exception 'A file not of its type was taken';
  exception when sqlstate 'PF004' then null;
  end;
  if auth.uid() is not null then raise exception 'The named account outlived the file'; end if;
end;
$$;
reset role;

-- A restore counts against the limit of parcels on their way, as the owner's own restore does.
insert into public.packages (user_id, tracking_number, carrier)
select '19000000-0000-0000-0000-000000000054', 'XE' || lpad(n::text, 12, '0'), 'xdp' from generate_series(1, 99) as n;
update public.packages set archived_at = now() where tracking_number = 'XD000000000013';
insert into public.packages (user_id, tracking_number, carrier) values ('19000000-0000-0000-0000-000000000054', 'XE999999999999', 'xdp');
set local role service_role;
do $$
begin
  perform public.set_account_package_archived(
    '19000000-0000-0000-0000-000000000054',
    (select id from public.packages where tracking_number = 'XD000000000013'),
    false
  );
  raise exception 'A restore went past the parcel limit';
exception when sqlstate 'P0001' then null;
end;
$$;
reset role;

-- The same-parcel answer and the delete, for the owner only: another account finds nothing, an answer without a merge
-- answers null, and the delete keeps the number's hash as the owner's own delete does.
set local role service_role;
do $$
declare
  parcel_id uuid := (select id from public.packages where tracking_number = 'XE999999999999');
  answered text;
  done boolean;
begin
  begin
    perform public.answer_account_same_parcel('19000000-0000-0000-0000-000000000054', parcel_id, 'forget');
    raise exception 'An unknown answer was taken';
  exception when sqlstate '22023' then null;
  end;
  answered := public.answer_account_same_parcel('19000000-0000-0000-0000-000000000054', parcel_id, 'dismiss');
  if answered is not null then raise exception 'A parcel without a merge dismissed one'; end if;
  answered := public.answer_account_same_parcel('19000000-0000-0000-0000-000000000054', parcel_id, 'keep_both');
  if answered is not null then raise exception 'A parcel suggesting no other kept two apart'; end if;
  if auth.uid() is not null then raise exception 'The named account outlived the answer'; end if;

  done := public.delete_account_package('19000000-0000-0000-0000-000000000055', parcel_id);
  if done or not exists (select 1 from public.packages where id = parcel_id) then
    raise exception 'Another account deleted the parcel';
  end if;
  done := public.delete_account_package('19000000-0000-0000-0000-000000000054', parcel_id);
  if not done or exists (select 1 from public.packages where id = parcel_id) then
    raise exception 'The owner could not delete the parcel';
  end if;
  if not exists (select 1 from public.account_deleted_numbers('19000000-0000-0000-0000-000000000054', array['XE999999999999'])) then
    raise exception 'The delete did not remember the number';
  end if;
  if auth.uid() is not null then raise exception 'The named account outlived the delete'; end if;
end;
$$;
reset role;

do $$
begin
  if has_function_privilege('authenticated', 'public.delete_account_package(uuid,uuid)', 'EXECUTE')
      or has_function_privilege('anon', 'public.delete_account_package(uuid,uuid)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.answer_account_same_parcel(uuid,uuid,text)', 'EXECUTE')
      or has_function_privilege('anon', 'public.answer_account_same_parcel(uuid,uuid,text)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.change_account_package_carrier(uuid,uuid,text,text,text)', 'EXECUTE')
      or has_function_privilege('anon', 'public.change_account_package_carrier(uuid,uuid,text,text,text)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.set_account_package_archived(uuid,uuid,boolean)', 'EXECUTE')
      or has_function_privilege('anon', 'public.set_account_package_archived(uuid,uuid,boolean)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.set_account_package_note(uuid,uuid,text)', 'EXECUTE')
      or has_function_privilege('anon', 'public.set_account_package_note(uuid,uuid,text)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.share_account_package(uuid,uuid,boolean,boolean,jsonb)', 'EXECUTE')
      or has_function_privilege('anon', 'public.share_account_package(uuid,uuid,boolean,boolean,jsonb)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.stop_account_package_share(uuid,uuid)', 'EXECUTE')
      or has_function_privilege('anon', 'public.stop_account_package_share(uuid,uuid)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.add_account_package_file(uuid,uuid,text,text,text,text,integer,integer)', 'EXECUTE')
      or has_function_privilege('anon', 'public.add_account_package_file(uuid,uuid,text,text,text,text,integer,integer)', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.remove_account_package_email_note(uuid,uuid)', 'EXECUTE')
      or has_function_privilege('anon', 'public.remove_account_package_email_note(uuid,uuid)', 'EXECUTE') then
    raise exception 'A user can act for another account';
  end if;
end;
$$;
rollback;
