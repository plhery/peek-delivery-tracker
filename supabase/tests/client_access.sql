\set ON_ERROR_STOP on

-- What the publishable key reaches in public, signed in or not. Supabase grants every
-- function, table and sequence a migration creates there to these roles, and
-- bootstrap.sql does the same, so a migration that forgets a revoke fails here.
do $$
declare
  anon_functions constant text[] := array['missing_migrations'];
  authenticated_functions constant text[] := array[
    'add_package_file', 'change_owned_package_carrier', 'change_owned_package_carrier_with_digits', 'claim_parcel_link',
    'delete_owned_package', 'delete_package_file', 'dismiss_parcel_merge', 'friends_action',
    'friends_activity', 'friends_snapshot', 'keep_parcels_apart', 'mark_owned_package_seen', 'merge_suggested_parcel',
    'missing_migrations', 'owned_delivery_emails', 'owned_package_share',
    'record_account_opened', 'remove_package_email_note', 'rename_owned_package', 'set_owned_notification_preferences', 'patch_owned_notification_preferences',
    'set_owned_advanced_switch', 'set_owned_delivery_postcode',
    'set_owned_package_archived', 'set_owned_package_delivered', 'set_owned_package_email_muted',
    'set_owned_package_notifications_muted', 'set_owned_package_provider_postcode', 'set_package_note',
    'share_owned_package', 'stop_owned_package_share', 'undo_parcel_merge'
  ];
  authenticated_tables constant text[] := array[
    'advanced_switches', 'notification_preferences', 'package_email_notes', 'package_files', 'package_notes', 'packages', 'tracking_events'
  ];
  metrics_functions constant text[] := array['carrier_worse'];
  -- Open to all, as they only reshape the text they are given.
  text_functions constant text[] := array['tracking_number_pattern', 'tracking_number_shape'];
  found text;
begin
  select string_agg(p.proname, ', ' order by p.proname) into found
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace
    and has_function_privilege('anon', p.oid, 'execute')
    and p.proname <> all (anon_functions);
  if found is not null then
    raise exception 'Callable without signing in: %. Revoke it from public and anon in its migration, or list it here.', found;
  end if;

  select string_agg(p.proname, ', ' order by p.proname) into found
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace
    and has_function_privilege('authenticated', p.oid, 'execute')
    and p.proname <> all (authenticated_functions);
  if found is not null then
    raise exception 'Callable by any signed-in user: %. Revoke it from public, anon and authenticated in its migration, or list it here.', found;
  end if;

  select string_agg(name, ', ' order by name) into found
  from unnest(anon_functions || authenticated_functions) as name
  where not exists (
    select 1 from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and p.proname = name
      and has_function_privilege('authenticated', p.oid, 'execute')
  );
  if found is not null then
    raise exception 'Listed here and not callable by a signed-in user: %', found;
  end if;

  select string_agg(format('%s.%s', c.relnamespace::regnamespace, c.relname), ', ' order by c.relname) into found
  from pg_class c
  where c.relnamespace in ('public'::regnamespace, 'metrics'::regnamespace, 'private'::regnamespace)
    and c.relkind in ('r', 'p', 'v', 'm')
    and (has_any_column_privilege('anon', c.oid, 'select') or has_any_column_privilege('anon', c.oid, 'insert')
      or has_any_column_privilege('anon', c.oid, 'update') or has_table_privilege('anon', c.oid, 'delete')
      or has_table_privilege('anon', c.oid, 'truncate'));
  if found is not null then
    raise exception 'Readable or writable without signing in: %', found;
  end if;

  -- A signed-in reader reads these tables, each held to the account's own rows, and writes none.
  select string_agg(format('%s.%s', c.relnamespace::regnamespace, c.relname), ', ' order by c.relname) into found
  from pg_class c
  where c.relnamespace in ('public'::regnamespace, 'metrics'::regnamespace, 'private'::regnamespace)
    and c.relkind in ('r', 'p', 'v', 'm')
    and (has_any_column_privilege('authenticated', c.oid, 'select') and (not c.relrowsecurity or c.relname <> all (authenticated_tables))
      or has_any_column_privilege('authenticated', c.oid, 'insert') or has_any_column_privilege('authenticated', c.oid, 'update')
      or has_table_privilege('authenticated', c.oid, 'delete') or has_table_privilege('authenticated', c.oid, 'truncate'));
  if found is not null then
    raise exception 'Readable or writable by any signed-in user: %. Revoke it from public, anon and authenticated in its migration, or give it row rules and list it here.', found;
  end if;

  -- What only the server or Grafana calls: a function in these schemas is open to everyone until its migration revokes it.
  select string_agg(p.oid::regprocedure::text, ', ' order by p.oid::regprocedure::text) into found
  from pg_proc p
  where p.pronamespace in ('metrics'::regnamespace, 'private'::regnamespace)
    and p.proname <> all (text_functions)
    and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')
      or has_function_privilege('metrics_reader', p.oid, 'execute') and p.proname <> all (metrics_functions));
  if found is not null then
    raise exception 'Callable from outside: %. Revoke it from public in its migration, or list it here.', found;
  end if;

  select string_agg(c.relname, ', ' order by c.relname) into found
  from pg_class c
  where c.relnamespace = 'public'::regnamespace
    and c.relkind = 'S'
    and (has_sequence_privilege('anon', c.oid, 'usage') or has_sequence_privilege('authenticated', c.oid, 'usage'));
  if found is not null then
    raise exception 'Sequence usable by a client role: %', found;
  end if;
end;
$$;

-- The account functions still answer a parcel's owner, and refuse a visitor who is not signed in.
begin;
insert into auth.users (id, email) values ('1a000000-0000-0000-0000-000000000018', 'client-access-test@example.test');
select set_config('request.jwt.claim.sub', '1a000000-0000-0000-0000-000000000018', true);
set local role authenticated;
do $$
declare
  parcel public.packages;
begin
  parcel := test_support.add_parcel('CA000000000001', 'Client access fixture');

  set local role anon;
  begin
    perform public.rename_owned_package(parcel.id, 'Renamed');
    raise exception 'rename_owned_package ran without a sign-in';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.delete_owned_package(parcel.id);
    raise exception 'delete_owned_package ran without a sign-in';
  exception when insufficient_privilege then null;
  end;

  set local role authenticated;
  perform public.rename_owned_package(parcel.id, 'Renamed');
  perform public.set_owned_package_notifications_muted(parcel.id, true);
  perform public.set_owned_package_archived(parcel.id, true);
  perform public.delete_owned_package(parcel.id);
  if exists (select 1 from public.packages where id = parcel.id) then
    raise exception 'The owner could not delete the archived parcel';
  end if;

  -- An advanced switch: on, then off, for the signed-in account only.
  set local role anon;
  begin
    perform public.set_owned_advanced_switch('someSwitch', true);
    raise exception 'set_owned_advanced_switch ran without a sign-in';
  exception when insufficient_privilege then null;
  end;
  set local role authenticated;
  if public.set_owned_advanced_switch('someSwitch', true) <> array['someSwitch'] then
    raise exception 'The account could not switch an advanced switch on';
  end if;
  if public.set_owned_advanced_switch('someSwitch', true) <> array['someSwitch'] then
    raise exception 'Switching an advanced switch on twice did not keep it on';
  end if;
  if (select count(*) from public.advanced_switches) <> 1 then
    raise exception 'Switching an advanced switch on twice kept two';
  end if;
  begin
    perform public.set_owned_advanced_switch('Not a name', true);
    raise exception 'set_owned_advanced_switch took a name it should refuse';
  exception when invalid_parameter_value then null;
  end;
  if public.set_owned_advanced_switch('someSwitch', false) <> '{}'::text[] then
    raise exception 'The account could not switch an advanced switch off';
  end if;
  if exists (select 1 from public.advanced_switches) then
    raise exception 'Switching an advanced switch off left its row';
  end if;
end;
$$;
rollback;
