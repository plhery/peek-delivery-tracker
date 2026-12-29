-- Two faults of "Last day to collect is tomorrow" (20261222213000).
--
-- Deleting a parcel its account was reminded of silenced the reminder of every other parcel with the same last day, as
-- two parcels that wait at one shop have. A deleted parcel's reminder now counts only against one added since: the same
-- one, added again.
--
-- Two numbers of one parcel made one lost the other's reminders: whoever follows its link was reminded of the same day
-- again, and one queued but not sent yet went to nobody. A merge and a leg link now move the reminders with the parcel,
-- unless that reader was already reminded about the one that stays, and Undo of a merge gives them back. One not sent
-- yet for another day than the parcel that stays waits until is left behind, as it would never be sent and would keep
-- its reader from being reminded of that parcel's own day.
--
-- The functions keep their arguments and columns, so it may be applied before or after the server.

do $migration$
declare
  change record;
  definition text;
begin
  for change in
    select * from (values
      (1, 'public.pickup_reminder_readers(boolean)',
'(told.package_id = package.id or (told.package_id is null and told.last_day = waiting.last_day))',
'(told.package_id = package.id or (told.package_id is null and told.last_day = waiting.last_day
            and told.created_at <= coalesce(package.owned_since, package.created_at)))'),
      (2, 'private.merge_same_parcel(uuid,uuid,text,jsonb)',
'  delivery_emails jsonb;
',
'  delivery_emails jsonb;
  pickup_reminders jsonb;
'),
      (3, 'private.merge_same_parcel(uuid,uuid,text,jsonb)',
'  select coalesce(jsonb_agg(id), ''[]'') into routing_signals',
'  select coalesce(jsonb_agg(id), ''[]'') into pickup_reminders from public.pickup_reminders where package_id = absorbed.id;
  update public.pickup_reminders as moving set package_id = kept.id
  where moving.package_id = absorbed.id
    and (moving.sent_at is not null or moving.last_day = private.awaited_until(kept))
    and not exists (select 1 from public.pickup_reminders as held
      where held.package_id = kept.id and held.alert_id is not distinct from moving.alert_id);
  select coalesce(jsonb_agg(id), ''[]'') into routing_signals'),
      (4, 'private.merge_same_parcel(uuid,uuid,text,jsonb)',
'    ''delivery_emails'', delivery_emails,
',
'    ''delivery_emails'', delivery_emails,
    ''pickup_reminders'', pickup_reminders,
'),
      (5, 'private.undo_same_parcel_merge(uuid)',
'  update public.tracking_routing_signals set package_id = absorbed.id
',
'  update public.pickup_reminders set package_id = absorbed.id
  where (package_id = kept.id or package_id is null)
    and id::text in (select jsonb_array_elements_text(coalesce(saved -> ''pickup_reminders'', ''[]'')));
  update public.tracking_routing_signals set package_id = absorbed.id
'),
      (6, 'public.link_package_tracking(uuid,uuid)',
'  delete from public.parcel_link_alerts as alert
',
'  update public.pickup_reminders as moving set package_id = p_delivery_id
  where moving.package_id = p_original_id
    and (moving.sent_at is not null or moving.last_day = private.awaited_until(delivery))
    and not exists (select 1 from public.pickup_reminders as held
      where held.package_id = p_delivery_id and held.alert_id is not distinct from moving.alert_id);
  delete from public.parcel_link_alerts as alert
')
    ) as changes (step, target, was, becomes) order by step
  loop
    -- Each fragment is changed where it is, once: a function that has changed since is not changed blindly.
    definition := pg_get_functiondef(change.target::regprocedure);
    if (length(definition) - length(replace(definition, change.was, ''))) / length(change.was) <> 1 then
      raise exception '% is not the function this migration changes (step %)', change.target, change.step;
    end if;
    execute replace(definition, change.was, change.becomes);
  end loop;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261229121900_pickup_reminders_follow_their_parcel') on conflict do nothing;
