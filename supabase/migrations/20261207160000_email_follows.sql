-- Delivery email links followed (POST /api/public/email-follows).
--
-- metrics.email_follows: each UTC day, how many times a delivery email's link to its parcel was followed, counted
-- by the website when it opens the link (`from=email`). A count only: no address, account, link or parcel. The
-- usage dashboard sets it beside the delivery emails sent that day (metrics.outgoing_emails_daily).

create table metrics.email_follows (
  day date primary key,
  follows integer not null check (follows > 0)
);
revoke all on metrics.email_follows from public, anon, authenticated;
grant select on metrics.email_follows to metrics_reader;

comment on table metrics.email_follows is
  'Delivery email links to a parcel followed each UTC day, as the website counted them. Counts only.';

create function public.record_email_follow()
returns void
language sql
security definer
set search_path = ''
as $$
  insert into metrics.email_follows as counted (day, follows)
  values ((now() at time zone 'UTC')::date, 1)
  on conflict (day) do update set follows = counted.follows + 1;
$$;
revoke all on function public.record_email_follow() from public, anon, authenticated;
grant execute on function public.record_email_follow() to service_role;

insert into public.applied_migrations (name) values ('20261207160000_email_follows') on conflict do nothing;
notify pgrst, 'reload schema';
