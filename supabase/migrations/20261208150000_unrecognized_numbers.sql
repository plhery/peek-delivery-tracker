-- Add takes an ID of 6 to 40 letters alone that no carrier's rule recognises (`unrecognizedTrackingNumber`), which the
-- scraper's gate refuses for holding no digit. The server keeps how such a parcel was filed (`unrecognized_number`):
--
-- - automatic: under no carrier, for the checks to find one;
-- - picked: under the carrier the reader picked.
--
-- Other parcels stay null. Nothing reads it but the counts (metrics.unrecognized_number_weeks), which say how many of
-- these parcels had a scan within 7 days: whether such IDs are parcels or noise.
--
-- Apply this before deploying the server that writes it. The server before it keeps working: it reads no new column.

alter table public.packages
  add column unrecognized_number text,
  add constraint packages_unrecognized_number_check check (unrecognized_number in ('automatic', 'picked'));

comment on column public.packages.unrecognized_number is
  'How a parcel added with an ID of letters alone that no carrier''s rule recognises was filed: automatic (under no carrier) or picked (under the reader''s carrier); null for every other parcel, and before 20261208150000_unrecognized_numbers.';

-- Parcels added with an unrecognised ID, by UTC week of addition (from Monday) and how they were filed: how many, how
-- many were added at least 7 days ago, and how many of those had a carrier's or a provider's scan stored within 7 days
-- of their addition. Peek's own rows are no scan. Parcels deleted since are not counted.
create view metrics.unrecognized_number_weeks as
select date_trunc('week', package.created_at at time zone 'UTC')::date as week,
  package.unrecognized_number as filed,
  count(*)::integer as parcels,
  count(*) filter (where package.created_at <= now() - interval '7 days')::integer as week_old,
  count(*) filter (where package.created_at <= now() - interval '7 days' and exists (
    select 1 from public.tracking_events as event
    where event.package_id = package.id and event.provider_event_id not like 'app:%'
      and event.created_at < package.created_at + interval '7 days'))::integer as scanned_in_7_days
from public.packages as package
where package.unrecognized_number is not null
group by 1, 2;

comment on view metrics.unrecognized_number_weeks is
  'Parcels added with an ID of letters alone no carrier recognises, by UTC week and how they were filed (packages.unrecognized_number): how many, how many are 7 days old, and how many of those had a scan within 7 days.';

grant select on metrics.unrecognized_number_weeks to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261208150000_unrecognized_numbers') on conflict do nothing;
