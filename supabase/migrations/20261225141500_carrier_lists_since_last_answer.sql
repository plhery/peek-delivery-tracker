-- The carriers that refuse every check (carrier_refusals) and those whose site is down (carrier_outages), read once a
-- minute to serve parcels. Both listed the same carriers from every check of the week: they now look up when each carrier
-- last answered, in the index, and read its failures since. The rules are those of 20261223140000_carrier_refusals and
-- 20261119200000_carrier_outages.

create or replace function public.carrier_refusals()
returns table(carrier text, since timestamptz)
language sql stable set search_path = pg_catalog as $$
  with recursive asked(subject) as (
    -- Every subject of a lookup, a step in the index each rather than a read of all their samples.
    (select s.subject from public.tracking_health_samples s where s.kind = 'provider' order by s.subject limit 1)
    union all
    select (select s.subject from public.tracking_health_samples s where s.kind = 'provider' and s.subject > asked.subject
      order by s.subject limit 1)
    from asked where asked.subject is not null
  ),
  failed as (
    select s.subject, s.observed_at, s.attempt_id,
      coalesce(p.tracking_number, a.package_id::text, s.attempt_id::text) as parcel,
      -- `trawl` opens the carrier's page in a browser of Peek's: an error there is the site's check it did not get past.
      -- Never null: bool_and below would pass over a failure it cannot tell.
      coalesce(s.details->>'category' in ('challenge', 'rate_limited')
        or (jsonb_typeof(s.details->'http_status') = 'number' and ((s.details->>'http_status')::numeric = 403
          or (s.details->>'step' = 'trawl' and (s.details->>'http_status')::numeric >= 500))), false) as refused
    from asked
    left join lateral (
      select answer.observed_at as at from public.tracking_health_samples answer
      where answer.kind = 'provider' and answer.subject = asked.subject and answer.healthy
        and coalesce(answer.details->>'category', '') not in ('shared_quota', 'rate_limit_wait', 'unanswered')
      order by answer.observed_at desc limit 1
    ) answered on true
    join public.tracking_health_samples s on s.kind = 'provider' and s.subject = asked.subject and not s.healthy
      and s.observed_at >= coalesce(answered.at, '-infinity'::timestamptz)
    left join public.tracking_sync_attempts a on a.id = s.attempt_id
    left join public.packages p on p.id = a.package_id
    -- A subject with capitals is a service that answers for several carriers, such as 17TRACK, no carrier.
    where asked.subject = lower(asked.subject)
      and coalesce(s.details->>'category', '') not in ('budget', 'shared_quota', 'rate_limit_wait', 'unanswered')
      and coalesce(s.details->>'reason', '') not in ('no_session_ready', 'proxy_refused', 'proxy_auth_refused')
  )
  select f.subject, min(f.observed_at)
  from failed f
  group by f.subject
  having bool_and(f.refused) and min(f.observed_at) <= now() - interval '3 hours'
    and (count(distinct f.parcel) >= 2 or count(distinct f.attempt_id) >= 3);
$$;

create or replace function public.carrier_outages()
returns table(carrier text, since timestamptz)
language sql stable set search_path = pg_catalog as $$
  with open_incident as (
    select distinct i.subject from public.tracking_health_incidents i
    where i.active and i.kind in ('refresh', 'provider') and coalesce(i.pending->>'state', 'open') = 'open'
  ),
  failed as (
    select s.subject, s.observed_at, s.attempt_id,
      coalesce(p.tracking_number, a.package_id::text, s.attempt_id::text) as parcel,
      -- Never null: bool_and below would pass over a failure it cannot tell.
      coalesce((s.details->>'category' = 'transport' and coalesce(s.details->>'reason', '') in ('', 'lookup_unavailable'))
        or s.details->>'category' = 'maintenance'
        or (s.details->>'category' = 'indeterminate' and s.details->>'reason' in ('maintenance_page', 'carrier_unavailable'))
        or (jsonb_typeof(s.details->'http_status') = 'number' and (s.details->>'http_status')::numeric >= 500), false) as site_down
    from open_incident o
    -- The carrier's site replied, a not-found included. A refusal under a quota every caller shares and a lookup
    -- waiting on rate limits say nothing of it.
    left join lateral (
      select answer.observed_at as at from public.tracking_health_samples answer
      where answer.kind = 'provider' and answer.subject = o.subject and answer.healthy
        and coalesce(answer.details->>'category', '') not in ('shared_quota', 'rate_limit_wait', 'unanswered')
      order by answer.observed_at desc limit 1
    ) answered on true
    join public.tracking_health_samples s on s.kind = 'provider' and s.subject = o.subject and not s.healthy
      and s.observed_at > coalesce(answered.at, '-infinity'::timestamptz)
    left join public.tracking_sync_attempts a on a.id = s.attempt_id
    left join public.packages p on p.id = a.package_id
    -- Failed on the carrier's own site.
    where s.details->>'step' in ('direct', 'retry', 'browser') or s.details->>'reason' in ('maintenance_page', 'carrier_unavailable')
  )
  select f.subject, min(f.observed_at)
  from failed f
  group by f.subject
  having bool_and(f.site_down)
    and (count(distinct f.parcel) >= 2
      or (count(distinct f.attempt_id) >= 3 and max(f.observed_at) - min(f.observed_at) >= interval '1 hour'));
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261225141500_carrier_lists_since_last_answer') on conflict do nothing;
