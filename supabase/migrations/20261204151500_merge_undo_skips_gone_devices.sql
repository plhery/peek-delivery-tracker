-- Undo puts back a merged parcel's rows, skipping one whose device, subscription or alert went. A Live Activity's
-- token or receipt names its device through a trigger that checks the device's owner, which refuses a device gone (a
-- sign-out deletes it) or moved to another account with a check violation, not a missing key. Undo raised it, so the
-- merge could never be undone, and a leg link that undoes the earlier leg's merge failed with it, every scheduled
-- run's account-wide link step included. Such a row is now skipped like the others.
create or replace function private.restore_rows(p_table regclass, p_rows jsonb)
returns void
language plpgsql
set search_path = ''
as $$
declare
  item jsonb;
begin
  for item in select value from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    begin
      execute format(
        'insert into %s overriding system value select (jsonb_populate_record(null::%s, $1)).* on conflict do nothing',
        p_table, p_table) using item;
    exception when foreign_key_violation or check_violation then
      null;
    end;
  end loop;
end;
$$;
revoke all on function private.restore_rows(regclass, jsonb) from public, anon, authenticated;

-- A parcel's delivery emails are one per stage. The merge and the leg link moved the other parcel's emails only when
-- the parcel they join had none at all, so one told it was ready to collect lost the other's "delivered" email and
-- could send it again. Each email now moves unless the parcel holds one for its stage.
do $migration$
declare
  merge_definition text := pg_get_functiondef('private.merge_same_parcel(uuid,uuid,text,jsonb)'::regprocedure);
  link_definition text := pg_get_functiondef('public.link_package_tracking(uuid,uuid)'::regprocedure);
  merge_move constant text := '  update public.delivery_emails set package_id = kept.id
  where package_id = absorbed.id
    and not exists (select 1 from public.delivery_emails where package_id = kept.id);';
  link_move constant text := '  update public.delivery_emails set package_id = p_delivery_id
  where package_id = p_original_id
    and not exists (select 1 from public.delivery_emails where package_id = p_delivery_id);';
begin
  if (length(merge_definition) - length(replace(merge_definition, merge_move, ''))) / length(merge_move) <> 1 then
    raise exception 'private.merge_same_parcel is not the function this migration changes';
  end if;
  if (length(link_definition) - length(replace(link_definition, link_move, ''))) / length(link_move) <> 1 then
    raise exception 'public.link_package_tracking is not the function this migration changes';
  end if;
  execute replace(merge_definition, merge_move, '  update public.delivery_emails as moving set package_id = kept.id
  where moving.package_id = absorbed.id
    and not exists (select 1 from public.delivery_emails as held where held.package_id = kept.id and held.stage = moving.stage);');
  execute replace(link_definition, link_move, '  update public.delivery_emails as moving set package_id = p_delivery_id
  where moving.package_id = p_original_id
    and not exists (select 1 from public.delivery_emails as held where held.package_id = p_delivery_id and held.stage = moving.stage);');
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261204151500_merge_undo_skips_gone_devices') on conflict do nothing;
