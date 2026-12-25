-- Peek no longer asks ParcelsApp, so nothing would come of the postcode it once asked for: the pages of the parcels
-- that still hold its request stop asking for one. Requests of the services Peek does ask are left as they are.
update public.packages
set carrier_data = carrier_data #- '{routing,provider_input_needed}'
where carrier_data #>> '{routing,provider_input_needed,provider}' = 'ParcelsApp';

insert into public.applied_migrations (name) values ('20261225191500_parcelsapp_postcode_requests') on conflict do nothing;
