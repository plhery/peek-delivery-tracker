-- Nothing reads a check's step by its own id, and the index that kept it is a twentieth of the database. The check and the
-- step's place in it are its key (tracking_sync_steps_attempt_sequence_key).
alter table public.tracking_sync_steps drop constraint tracking_sync_steps_pkey;

insert into public.applied_migrations (name) values ('20261228050700_steps_without_a_second_key') on conflict do nothing;
