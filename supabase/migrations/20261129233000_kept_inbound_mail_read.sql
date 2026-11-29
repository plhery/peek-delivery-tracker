-- The maintainer's re-read of a kept email (scripts/reread-kept-email.mjs): the server reads one by its id, with its
-- account and when it came, to read it again with today's rules. Server-only, as the emails are. Null when there is
-- none with that id, such as one deleted after 30 days.
create function public.kept_inbound_mail(p_id bigint)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('user_id', kept.user_id, 'received_at', kept.received_at, 'raw', encode(kept.raw, 'base64'))
  from private.inbound_mail_kept as kept
  where kept.id = p_id;
$$;
revoke all on function public.kept_inbound_mail(bigint) from public, anon, authenticated;
grant execute on function public.kept_inbound_mail(bigint) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261129233000_kept_inbound_mail_read') on conflict do nothing;
