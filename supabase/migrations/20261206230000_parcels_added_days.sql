-- Parcels added to accounts each UTC day by how they came in, as metrics.parcels_added_weeks counts them by week, so
-- the usage dashboard can set the parcels emails added beside the emails received (inbound_email_total). See
-- docs/OBSERVABILITY.md. Nothing here names a parcel or an account.

create view metrics.parcels_added_days as
select (package.created_at at time zone 'UTC')::date as day,
  coalesce(package.added_by, 'unknown') as added_by,
  package.added_by_assistant as assistant,
  count(*)::integer as parcels
from public.packages as package
where package.user_id is not null
  and package.created_at >= (select min(labelled.created_at) from public.packages as labelled where labelled.added_by is not null)
group by 1, 2, 3;

comment on view metrics.parcels_added_days is
  'Parcels added to accounts by UTC day and how they came in (packages.added_by, unknown when the server did not say), with the assistant for an assistant''s.';

grant select on metrics.parcels_added_days to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261206230000_parcels_added_days') on conflict do nothing;
