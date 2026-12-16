-- The app push queue read every stored scan of every account with a phone, for each of its four transports every
-- few seconds, to find nothing waiting. A scan still waiting two days after it was stored is past announcing: one
-- with a clock is old news after a day (`isOldNews`), one without after two (`pastRound`). The queue now reads the
-- last two days, through an index on when scans were stored.
create index tracking_events_created_idx on public.tracking_events (created_at);

do $$
declare
  definition text;
  changed text;
begin
  perform set_config('search_path', '', true);
  definition := regexp_replace(pg_get_viewdef(to_regclass('public.pending_native_push_notifications'), true), ';\s*$', '');
  if (select count(*) from regexp_matches(definition, 'WHERE device\.disabled_at IS NULL AND ', 'g')) <> 1 then
    raise exception 'pending_native_push_notifications has no single device filter to bound';
  end if;
  changed := regexp_replace(definition, 'WHERE device\.disabled_at IS NULL AND ',
    'WHERE device.disabled_at IS NULL AND event.created_at > (now() - ''2 days''::interval) AND ');
  execute format('create or replace view public.pending_native_push_notifications with (security_invoker = true) as %s', changed);
  revoke all on public.pending_native_push_notifications from public, anon, authenticated;
  grant select on public.pending_native_push_notifications to service_role;
end;
$$;
notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261216120000_native_push_recent_scans') on conflict do nothing;
