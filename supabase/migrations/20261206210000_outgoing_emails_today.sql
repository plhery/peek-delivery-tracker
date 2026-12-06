-- Today's outgoing emails, for the server's warning before the mail service's daily allowance runs out
-- (docs/OBSERVABILITY.md): the delivery emails sent and the sign-in codes Auth sent since midnight UTC, counted as
-- metrics.outgoing_emails_daily counts them, and when the send after the first `p_after` of the day went out, or null
-- while there were no more. Counts and a time only. The server calls it with its service role; nobody else can.
create function public.outgoing_emails_today(p_after integer)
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
    (select later.at from sends as later order by later.at offset greatest(p_after, 0) limit 1)
  from sends;
$$;

revoke all on function public.outgoing_emails_today(integer) from public, anon, authenticated;
grant execute on function public.outgoing_emails_today(integer) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261206210000_outgoing_emails_today') on conflict do nothing;
