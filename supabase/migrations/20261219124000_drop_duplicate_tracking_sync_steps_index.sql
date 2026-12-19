-- tracking_sync_steps had two indexes on (attempt_id, sequence): the unique one behind the constraint
-- tracking_sync_steps_attempt_sequence_key, and tracking_sync_steps_attempt_idx (20260831220000), which backed no
-- constraint and served no read the unique one does not. Each took 523 MiB on 19 December. Production dropped it
-- concurrently before this migration, so there this drops nothing; a new database no longer keeps the copy.
drop index if exists public.tracking_sync_steps_attempt_idx;

insert into public.applied_migrations (name) values ('20261219124000_drop_duplicate_tracking_sync_steps_index') on conflict do nothing;
