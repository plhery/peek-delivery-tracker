-- A notice waits in a phone's inbox until its news is over, where that is sooner than a day: "Last day to collect is
-- tomorrow" is not handed over once that day has begun, as no push service delivers it then. The parameter's default
-- keeps the previous server's calls valid while it still runs.
drop function public.put_push_inbox(text, text, jsonb, uuid);

-- Puts a notification in a phone's inbox, in place of the one waiting for the same thing, for p_kept_seconds, a day at
-- most. A phone that never polls keeps its newest fifty.
create function public.put_push_inbox(
  p_token text, p_collapse_key text, p_data jsonb, p_device_id uuid default null, p_kept_seconds integer default 86400
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  kept_until constant timestamptz := pg_catalog.now() + pg_catalog.make_interval(secs => least(coalesce(p_kept_seconds, 86400), 86400));
begin
  insert into public.push_inbox (token, collapse_key, data, device_id, expires_at)
  values (p_token, nullif(p_collapse_key, ''), p_data, p_device_id, kept_until)
  on conflict (token, collapse_key) do update
  set data = excluded.data, device_id = excluded.device_id, created_at = pg_catalog.now(), expires_at = excluded.expires_at;
  delete from public.push_inbox
  where token = p_token
    and id not in (
      select id from public.push_inbox where token = p_token order by created_at desc, id desc limit 50
    );
end;
$$;

revoke all on function public.put_push_inbox(text, text, jsonb, uuid, integer) from public, anon, authenticated;
grant execute on function public.put_push_inbox(text, text, jsonb, uuid, integer) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223015000_inbox_notice_kept_until_its_news_is_over') on conflict do nothing;
