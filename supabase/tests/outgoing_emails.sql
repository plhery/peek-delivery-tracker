\set ON_ERROR_STOP on
begin;

-- Outgoing emails per UTC day: delivery emails by how they ended and sign-in codes, counted together for Grafana,
-- which reads the counts and never the emails or the audit log.
do $$
declare
  reader constant uuid := '1e000000-0000-4000-8000-000000000614';
  today date := (now() at time zone 'UTC')::date;
  before metrics.outgoing_emails_daily;
  after metrics.outgoing_emails_daily;
begin
  if not has_table_privilege('metrics_reader', 'metrics.outgoing_emails_daily', 'SELECT')
      or has_table_privilege('metrics_reader', 'public.delivery_emails', 'SELECT')
      or has_table_privilege('metrics_reader', 'auth.audit_log_entries', 'SELECT') then
    raise exception 'Grafana reads the emails or the audit log themselves, or not their daily counts';
  end if;

  select * into before from metrics.outgoing_emails_daily where day = today;

  insert into auth.users (id, email) values (reader, 'outgoing-emails-test@example.test');
  insert into public.delivery_emails (user_id, status, attempts, claimed_at, sent_at, reason) values
    (reader, 'sent', 1, now(), now(), null),
    (reader, 'sent', 1, now(), now(), null),
    (reader, 'skipped', 0, now(), null, 'service_cap'),
    (reader, 'skipped', 0, now(), null, 'account_cap'),
    (reader, 'skipped', 0, now(), null, 'no_address'),
    (reader, 'failed', 1, now(), null, 'smtp'),
    (reader, 'claimed', 0, now(), null, null);
  insert into auth.audit_log_entries (id, payload, created_at) values
    (gen_random_uuid(), '{"action": "user_confirmation_requested"}', now()),
    (gen_random_uuid(), '{"action": "user_recovery_requested"}', now()),
    (gen_random_uuid(), '{"action": "login"}', now());

  select * into after from metrics.outgoing_emails_daily where day = today;
  if after.delivery_sent - coalesce(before.delivery_sent, 0) <> 2
      or after.delivery_capped - coalesce(before.delivery_capped, 0) <> 2
      or after.delivery_failed - coalesce(before.delivery_failed, 0) <> 1
      or after.sign_in_codes - coalesce(before.sign_in_codes, 0) <> 2 then
    raise exception 'Today counted % after %', after, before;
  end if;
end;
$$;

rollback;
