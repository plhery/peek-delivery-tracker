-- The app push queue read every scan of the last two days, for every account, to keep those of the parcels with a
-- phone: a few thousand of about thirty thousand, for each of its four transports every few seconds. An index on a
-- parcel's scans by when they were stored lets it read those parcels' scans alone: about half the time a read.
create index tracking_events_package_created_idx on public.tracking_events (package_id, created_at);

insert into public.applied_migrations (name) values ('20261216170000_native_push_scans_by_parcel') on conflict do nothing;
