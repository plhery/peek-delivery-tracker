-- The carriers that refuse every check now, which a parcel tracked by one of them and told of by nobody else says to its
-- reader (carrierOutages.ts): Peek's checks reach the carrier, which answers each with a bot check, a refusal or a limit,
-- as Speedy's did. The carrier's site is up for its reader, so this is no outage of its own (carrier_outages).
-- A carrier is listed three hours after the first refusal since it last answered, once two parcels or three checks were
-- refused, and only while nothing but refusals came back. A page Peek could not read or a site not found is not one. Its
-- first answer, a not-found included, ends it. Checks Peek held back itself (its budget, a wait on a limit, no session or
-- proxy to ask with) say nothing of the carrier.

create or replace function public.carrier_refusals()
returns table(carrier text, since timestamptz)
language sql stable set search_path = pg_catalog as $$
  with failed as (
    select s.subject, s.observed_at, s.attempt_id,
      coalesce(p.tracking_number, a.package_id::text, s.attempt_id::text) as parcel,
      -- `trawl` opens the carrier's page in a browser of Peek's: an error there is the site's check it did not get past.
      -- Never null: bool_and below would pass over a failure it cannot tell.
      coalesce(s.details->>'category' in ('challenge', 'rate_limited')
        or (jsonb_typeof(s.details->'http_status') = 'number' and ((s.details->>'http_status')::numeric = 403
          or (s.details->>'step' = 'trawl' and (s.details->>'http_status')::numeric >= 500))), false) as refused
    from public.tracking_health_samples s
    left join public.tracking_sync_attempts a on a.id = s.attempt_id
    left join public.packages p on p.id = a.package_id
    -- A subject with capitals is a service that answers for several carriers, such as 17TRACK, no carrier.
    where s.kind = 'provider' and not s.healthy and s.subject = lower(s.subject)
      and coalesce(s.details->>'category', '') not in ('budget', 'shared_quota', 'rate_limit_wait', 'unanswered')
      and coalesce(s.details->>'reason', '') not in ('no_session_ready', 'proxy_refused', 'proxy_auth_refused')
      and not exists (select from public.tracking_health_samples answer
        where answer.kind = 'provider' and answer.subject = s.subject and answer.healthy and answer.observed_at > s.observed_at
          and coalesce(answer.details->>'category', '') not in ('shared_quota', 'rate_limit_wait', 'unanswered'))
  )
  select f.subject, min(f.observed_at)
  from failed f
  group by f.subject
  having bool_and(f.refused) and min(f.observed_at) <= now() - interval '3 hours'
    and (count(distinct f.parcel) >= 2 or count(distinct f.attempt_id) >= 3);
$$;

revoke all on function public.carrier_refusals() from public, anon, authenticated;
grant execute on function public.carrier_refusals() to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223140000_carrier_refusals') on conflict do nothing;
