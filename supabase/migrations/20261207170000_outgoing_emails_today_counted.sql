-- The server's warning before a mail service's daily allowance runs out can count one kind of email alone, for a
-- deployment whose delivery emails and sign-in codes go through two mail services (docs/DEPLOYMENT.md):
-- `outgoing_emails_today`'s `p_counted` is 'delivery_emails' or 'sign_in_codes', and `passed_at` is then when the
-- send of that kind past the line went out. Any other value counts both kinds, as before. Both counts are returned
-- either way (see 20261206210000_outgoing_emails_today, the last that defined it).
--
-- Apply this before deploying the server that uses it. The server before it keeps working: it sends no `p_counted`,
-- which defaults to both kinds.

drop function public.outgoing_emails_today(integer);
create function public.outgoing_emails_today(p_after integer, p_counted text default 'all')
returns table (delivery_sent integer, sign_in_codes integer, passed_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  with sends as (
    select email.sent_at as at, true as delivery
    from public.delivery_emails as email
    where email.status = 'sent' and email.sent_at >= date_trunc('day', now(), 'UTC')
    union all
    select entry.created_at, false
    from auth.audit_log_entries as entry
    where entry.created_at >= date_trunc('day', now(), 'UTC')
      and entry.payload ->> 'action' in ('user_confirmation_requested', 'user_recovery_requested')
  )
  select
    (count(*) filter (where sends.delivery))::integer,
    (count(*) filter (where not sends.delivery))::integer,
    (
      select later.at from sends as later
      where case p_counted when 'delivery_emails' then later.delivery when 'sign_in_codes' then not later.delivery else true end
      order by later.at offset greatest(p_after, 0) limit 1
    )
  from sends;
$$;

revoke all on function public.outgoing_emails_today(integer, text) from public, anon, authenticated;
grant execute on function public.outgoing_emails_today(integer, text) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261207170000_outgoing_emails_today_counted') on conflict do nothing;
