-- Only metrics.health used this index, to count the failed checks of the last three hours, and
-- tracking_sync_attempts_started_idx gives it those hours as fast.
-- On a busy server drop it first, alone and with `concurrently`, which no transaction allows.
drop index if exists public.tracking_sync_attempts_outcome_started_idx;

-- Each check leaves a dead row as it ends, and the default waits for a fifth of the table before they are cleaned.
alter table public.tracking_sync_attempts set (autovacuum_vacuum_scale_factor = 0.02, autovacuum_analyze_scale_factor = 0.02);

insert into public.applied_migrations (name) values ('20261228050900_check_log_takes_less_room') on conflict do nothing;
