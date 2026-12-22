-- Validates the two checks 20261222213000_pickup_reminders widened without reading their tables: on its own, reading the
-- sync history holds up no check meanwhile.

alter table public.sync_jobs validate constraint sync_jobs_reason_check;
alter table public.tracking_sync_attempts validate constraint tracking_sync_attempts_trigger_check;

insert into public.applied_migrations (name) values ('20261222213100_validate_reminder_checks') on conflict do nothing;
