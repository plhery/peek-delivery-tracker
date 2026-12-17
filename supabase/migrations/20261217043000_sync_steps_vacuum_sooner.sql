-- The audit keeps a check's steps 90 days, so each day about as many steps go as come: by default autovacuum waits for
-- a fifth of the table (about 1.9 million rows) to change, five days of them, and analyzes after a tenth. Every reader
-- of the steps walks the dead rows meanwhile. A vacuum and an analyze after a fiftieth come about twice a day.
alter table public.tracking_sync_steps set (
  autovacuum_vacuum_scale_factor = 0.02,
  autovacuum_vacuum_insert_scale_factor = 0.02,
  autovacuum_analyze_scale_factor = 0.02
);

insert into public.applied_migrations (name) values ('20261217043000_sync_steps_vacuum_sooner') on conflict do nothing;
