-- Saving a notification setting checked the account's time zone each time, which reads every zone file of the server,
-- with the reader waiting. A zone already stored was checked when it was: only another one is looked up.
do $migration$
declare
  signature constant regprocedure := 'public.set_owned_notification_preferences(text[],time,time,text,boolean,boolean,text,text,boolean)';
  definition text := pg_get_functiondef(signature);
  before constant text := 'or not exists (
        select 1 from pg_catalog.pg_timezone_names where name = p_timezone
      ) then';
  after constant text := 'or (p_timezone is distinct from (
          select kept.timezone from public.notification_preferences as kept where kept.user_id = actor_id
        ) and not exists (
          select 1 from pg_catalog.pg_timezone_names where name = p_timezone
        )) then';
begin
  if (length(definition) - length(replace(definition, before, ''))) / length(before) <> 1 then
    raise exception '% is not the function this migration changes', signature;
  end if;
  execute replace(definition, before, after);
end;
$migration$;

insert into public.applied_migrations (name) values ('20261228050300_time_zone_checked_when_it_changes') on conflict do nothing;
