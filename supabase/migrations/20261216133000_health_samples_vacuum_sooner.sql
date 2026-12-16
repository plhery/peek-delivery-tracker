-- record_tracking_health deletes the samples older than a week on each call, and the rows it deleted stay in the
-- table until a vacuum: by default one comes once a fifth of the table has gone, about a day and a half of samples,
-- and until then every call reads them all again. A vacuum after a fiftieth keeps that to a few hours of samples.
alter table public.tracking_health_samples set (autovacuum_vacuum_scale_factor = 0.02);

insert into public.applied_migrations (name) values ('20261216133000_health_samples_vacuum_sooner') on conflict do nothing;
