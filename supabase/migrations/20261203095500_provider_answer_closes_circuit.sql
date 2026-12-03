-- A provider that answers for a number, even without history, is up: its run of failures ends. A not-found used to
-- keep the count, so a provider back from an outage whose first answers were all not-found still rested an hour after
-- each slow lookup, until a lookup returned history.
--
-- A lookup that ends without the provider's answer (cancelled, cut by the caller's budget, a number behind the
-- provider's block, a provider still reading) reports `unanswered`: it rests the provider as briefly as an answer and
-- keeps its count. Its wait is spacing, not a rest, as after an answer (`held`).

create or replace function public.finish_tracking_provider(p_provider text, p_token uuid, p_kind text, p_retry_ms bigint, p_duration_ms integer)
returns void language plpgsql set search_path = pg_catalog as $$
declare row public.tracking_provider_health; delay_ms bigint;
begin
  if p_kind is not null and p_kind not in ('rate_limited', 'not_found', 'unanswered', 'verification', 'schema', 'transport') then
    raise exception 'Invalid failure category';
  end if;
  select * into row from public.tracking_provider_health where provider = p_provider and lease_token = p_token for update;
  if not found then return; end if; -- A stale worker cannot release a newer lease.
  -- Not-found belongs to this parcel. It does not open the provider's circuit, and the provider answered.
  delay_ms := case when p_kind is null or p_kind in ('not_found', 'unanswered') then 5000
    when p_kind = 'rate_limited' then greatest(900000, least(604800000, p_retry_ms))
    when p_kind = 'verification' then 3600000
    else least(3600000, 60000 * power(2, least(row.failures, 6)))::bigint end;
  update public.tracking_provider_health set
    failures = case when p_kind is null or p_kind = 'not_found' then 0 when p_kind = 'unanswered' then failures
      else least(20, failures + 1) end,
    successes = successes + case when p_kind is null then 1 else 0 end,
    last_failure_kind = p_kind,
    last_success_at = case when p_kind is null then now() else last_success_at end,
    last_duration_ms = greatest(0, p_duration_ms),
    next_allowed_at = now() + delay_ms * interval '1 millisecond', lease_token = null, lease_until = null
  where provider = p_provider;
end;
$$;

create or replace function public.acquire_tracking_provider(p_provider text, p_hourly_limit integer, p_reserve integer default 0)
returns jsonb language plpgsql set search_path = pg_catalog as $$
declare row public.tracking_provider_health; token uuid := gen_random_uuid(); remaining double precision;
begin
  if p_hourly_limit < 1 or p_reserve < 0 or p_reserve + 1 > p_hourly_limit / 2.0 then
    raise exception 'Invalid provider limit';
  end if;
  insert into public.tracking_provider_health(provider) values(p_provider) on conflict do nothing;
  select * into row from public.tracking_provider_health where provider = p_provider for update;
  if row.next_allowed_at > now() or row.lease_until > now() then
    return jsonb_build_object('token', null, 'retry_at', greatest(row.next_allowed_at, coalesce(row.lease_until, now())),
      'held', coalesce(row.lease_until > now(), false)
        or (row.last_failure_kind is null or row.last_failure_kind in ('not_found', 'unanswered')));
  end if;
  if p_hourly_limit is not null then
    remaining := least(p_hourly_limit / 2.0, coalesce(row.allowance, p_hourly_limit / 2.0)
      + extract(epoch from now() - coalesce(row.allowance_at, now())) * p_hourly_limit / 3600.0);
    if remaining < 1 + p_reserve then
      return jsonb_build_object('token', null, 'limited', true,
        'retry_at', now() + (1 + p_reserve - remaining) * 3600.0 / p_hourly_limit * interval '1 second');
    end if;
  end if;
  update public.tracking_provider_health set lease_token = token, lease_until = now() + interval '90 seconds',
    last_attempt_at = now(), attempts = attempts + 1,
    allowance = case when p_hourly_limit is null then allowance else remaining - 1 end,
    allowance_at = case when p_hourly_limit is null then allowance_at else now() end
  where provider = p_provider;
  return jsonb_build_object('token', token, 'retry_at', now() + interval '90 seconds');
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261203095500_provider_answer_closes_circuit') on conflict do nothing;
