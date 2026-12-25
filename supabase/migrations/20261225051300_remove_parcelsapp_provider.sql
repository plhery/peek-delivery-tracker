-- ParcelsApp is no longer a provider (#109): the shared leases and allowances refuse its name and its row goes. The
-- parcels, scans, checks and daily counts it served keep its name.
-- Database gate: providers removed ParcelsApp
delete from public.tracking_provider_health where provider = 'ParcelsApp';
alter table public.tracking_provider_health drop constraint tracking_provider_health_provider_check;
alter table public.tracking_provider_health add constraint tracking_provider_health_provider_check
  check (provider in ('17TRACK', 'Ordertracker', 'Ship24', 'Postal Ninja', 'Track123', 'Track718', 'UPU'));
insert into public.applied_migrations (name) values ('20261225051300_remove_parcelsapp_provider') on conflict do nothing;
