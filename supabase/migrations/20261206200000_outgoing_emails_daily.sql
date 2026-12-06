-- Outgoing emails per UTC day, for the usage dashboard's "Outgoing emails per day": the delivery emails by how they
-- ended, and the sign-in codes Auth sent (a new account's confirmation or an existing account's code). Both go through
-- the same SMTP service and share its allowance (docs/DEPLOYMENT.md, "Delivery email"), so the dashboard draws them
-- together against Peek's own cap and the provider's. Counts only: no account, parcel or address.
--
-- A delivery email counts on the day it was sent, or claimed when it never was. A code counts on the day Auth recorded
-- the request; Auth records it in the transaction that sends the email, so a send that failed is not counted.
create view metrics.outgoing_emails_daily as
with delivery as (
  select (coalesce(email.sent_at, email.claimed_at) at time zone 'UTC')::date as day,
    count(*) filter (where email.status = 'sent')::integer as delivery_sent,
    count(*) filter (where email.status = 'skipped' and email.reason in ('account_cap', 'service_cap'))::integer
      as delivery_capped,
    count(*) filter (where email.status = 'failed')::integer as delivery_failed
  from public.delivery_emails as email
  group by 1
), sign_in as (
  select (entry.created_at at time zone 'UTC')::date as day, count(*)::integer as sign_in_codes
  from auth.audit_log_entries as entry
  where entry.payload ->> 'action' in ('user_confirmation_requested', 'user_recovery_requested')
  group by 1
)
select day,
  coalesce(delivery.delivery_sent, 0) as delivery_sent,
  coalesce(delivery.delivery_capped, 0) as delivery_capped,
  coalesce(delivery.delivery_failed, 0) as delivery_failed,
  coalesce(sign_in.sign_in_codes, 0) as sign_in_codes
from delivery
full join sign_in using (day);

comment on view metrics.outgoing_emails_daily is
  'Emails sent per UTC day: delivery emails sent, skipped at a daily cap and failed (public.delivery_emails), and sign-in codes Auth sent (auth.audit_log_entries).';

grant select on metrics.outgoing_emails_daily to metrics_reader;

insert into public.applied_migrations (name) values ('20261206200000_outgoing_emails_daily') on conflict do nothing;
