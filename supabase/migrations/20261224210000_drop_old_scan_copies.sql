-- The rows that seven repairs of 20 to 22 October removed from tracking_events, kept beside it in case one had to
-- be put back. None was, nothing reads them, and they hold scans of parcels whose owners may have deleted them since.
-- The gzyl pair was made by hand in production, so a new database has none. A drop fails if anything still hangs on a table.
drop table private.dhl_express_wall_clock_copies;
drop table private.dated_stage_sightings;
drop table private.whole_hour_provider_copies;
drop table private.misread_clock_provider_copies;
drop table private.universal_provider_notices;
drop table if exists private.repair_gzyl_town_duplicates_20261022_observations;
drop table if exists private.repair_gzyl_town_duplicates_20261022;

insert into public.applied_migrations (name) values ('20261224210000_drop_old_scan_copies') on conflict do nothing;
