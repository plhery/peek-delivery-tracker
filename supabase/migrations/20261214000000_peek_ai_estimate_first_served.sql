-- Peek AI keeps an estimate the server served twice in one batch as it was first served, the batch's first of the
-- two, as note_peek_ai_estimates says. The insert read the batch through a join with the parcels, and a hash join
-- hands its rows back in its own order: once the parcels table is large, the batch's last copy came first and stayed.
create or replace function public.note_peek_ai_estimates(p_estimates jsonb)
returns integer language sql volatile set search_path = '' as $$
  with given as (
    select distinct on (given.package_id, given.shown_on, given.says, given.why, given.ends_at) given.*
    from pg_catalog.jsonb_array_elements(p_estimates) with ordinality as item(estimate, position)
    cross join lateral pg_catalog.jsonb_to_record(item.estimate) as given(package_id uuid, shown_on date, utc_offset smallint,
      first_shown_at timestamptz, says text, why text, day date, hour text, carrier_day date, ends_at timestamptz,
      sure numeric, carrier text, carrier_expected text, carrier_expected_from text, model_version text, basis jsonb)
    order by given.package_id, given.shown_on, given.says, given.why, given.ends_at, item.position
  ), noted as (
    insert into public.peek_ai_estimates (package_id, shown_on, utc_offset, first_shown_at, says, why, day, hour,
      carrier_day, ends_at, sure, carrier, carrier_expected, carrier_expected_from, model_version, basis)
    select given.package_id, given.shown_on, given.utc_offset, coalesce(given.first_shown_at, pg_catalog.now()), given.says,
      given.why, given.day, given.hour, given.carrier_day, given.ends_at, pg_catalog.round(given.sure, 2), given.carrier,
      left(given.carrier_expected, 80), left(given.carrier_expected_from, 80), given.model_version,
      coalesce(given.basis, '{}')
    from given
    where exists (select 1 from public.packages as parcel where parcel.id = given.package_id)
    on conflict (package_id, shown_on, says, why, ends_at) do nothing
    returning 1
  )
  select count(*)::integer from noted;
$$;

insert into public.applied_migrations (name) values ('20261214000000_peek_ai_estimate_first_served') on conflict do nothing;
