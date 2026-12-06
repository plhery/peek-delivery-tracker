-- Who named the carrier a parcel was added under (`carrier_named_by`), to count how often Peek names it:
--
-- - format: the number's format, as Add read it;
-- - recognized: Add's check of the carriers, or the carrier that check said wants a postcode or a phone's digits;
-- - reader: the reader chose it by hand;
-- - none: it was added under no carrier, and the checks look for one.
--
-- Add says it with the number (CreatePackageRequest.carrierFrom, PublicLookupRequest.carrierFrom): the web now, the
-- apps from their next releases. The server keeps it just after it adds a parcel or a lookup. Parcels added any other
-- way (an email, an assistant, a link), and those added before, stay null: nothing is guessed. Nothing reads it but
-- the counts (metrics.carrier_named_days).
--
-- Apply this before deploying the server that writes it. The server before it keeps working: it reads no new column.

alter table public.packages
  add column carrier_named_by text,
  add constraint packages_carrier_named_by_check check (carrier_named_by in ('format', 'recognized', 'reader', 'none'));

comment on column public.packages.carrier_named_by is
  'Who named the carrier the parcel was added under, as Add said: format (the number''s), recognized (Add''s check of the carriers), reader (chosen by hand) or none (no carrier); null when Add did not say, and before 20261206235000_carrier_named_by.';

-- Parcels and lookups added each UTC day by who named their carrier. A lookup kept at sign-in counts once, on its
-- lookup's day; parcels deleted since are not counted.
create view metrics.carrier_named_days as
select (package.created_at at time zone 'UTC')::date as day,
  package.carrier_named_by as named_by,
  count(*)::integer as parcels
from public.packages as package
where package.carrier_named_by is not null
group by 1, 2;

comment on view metrics.carrier_named_days is
  'Parcels and lookups added by UTC day and who named their carrier when Add said so (packages.carrier_named_by).';

grant select on metrics.carrier_named_days to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261206235000_carrier_named_by') on conflict do nothing;
