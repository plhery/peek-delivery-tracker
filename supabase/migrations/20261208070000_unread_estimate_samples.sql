-- An unread delivery estimate's values, as the checks met them: the scraper may give a named field's
-- value beside its name when it is a scalar, and its row keeps each value with the time a check
-- first met it, the newest 64. A countdown the carrier fills only in the last minutes before
-- delivery (Australia Post's minutes and stops away on the run) can be learnt only from them.
alter table public.tracking_routing_signals add column if not exists samples jsonb;
alter table public.tracking_routing_signals drop constraint if exists tracking_routing_signals_samples_check;
alter table public.tracking_routing_signals add constraint tracking_routing_signals_samples_check check (
  samples is null or (jsonb_typeof(samples) = 'array' and jsonb_array_length(samples) between 1 and 64));

create or replace function public.record_tracking_routing_signals(
  p_attempt_id uuid, p_package_id uuid, p_tracking_number text, p_signals jsonb
)
returns integer language plpgsql security definer set search_path = pg_catalog as $$
declare
  number text := upper(regexp_replace(coalesce(p_tracking_number, ''), '[[:space:].-]', '', 'g'));
  parcel uuid;
  s jsonb;
  sample jsonb;
  recorded integer := 0;
begin
  if length(number) not between 1 and 64 or jsonb_typeof(p_signals) <> 'array' or jsonb_array_length(p_signals) > 32 then
    raise exception 'Invalid tracking routing signals' using errcode = '22023';
  end if;
  delete from public.tracking_routing_signals where last_seen < now() - interval '90 days';
  select id into parcel from public.packages where id = p_package_id;
  for s in select value from jsonb_array_elements(p_signals) loop
    if jsonb_typeof(s) <> 'object'
        or coalesce(s->>'signal', '') not in ('carrier_coverage_discovered', 'carrier_auto_swapped',
          'carrier_mismatch_confirmed', 'direct_support_opportunity', 'unread_delivery_estimate')
        or length(coalesce(s->>'carrier', '')) not between 1 and 100
        or length(coalesce(s->>'subject', '')) not between 1 and 100
        or (s ? 'value' and (s->>'signal' <> 'unread_delivery_estimate'
          or jsonb_typeof(s->'value') not in ('number', 'boolean', 'string')
          or (jsonb_typeof(s->'value') = 'string' and length(s->>'value') not between 1 and 64))) then
      raise exception 'Invalid tracking routing signal' using errcode = '22023';
    end if;
    sample := case when s ? 'value' then jsonb_build_object('at', now(), 'value', s->'value') end;
    insert into public.tracking_routing_signals as stored (signal, carrier, subject, tracking_number, package_id, last_attempt_id, samples)
    values (s->>'signal', s->>'carrier', s->>'subject', number, parcel, p_attempt_id,
      case when sample is not null then jsonb_build_array(sample) end)
    on conflict (signal, carrier, subject, tracking_number) do update set
      count = stored.count + 1, last_seen = now(), last_attempt_id = excluded.last_attempt_id,
      package_id = coalesce(excluded.package_id, stored.package_id),
      -- A value the row's newest sample holds already adds nothing; past 64, the oldest goes.
      samples = case
        when sample is null or stored.samples->-1->'value' = sample->'value' then stored.samples
        else (select jsonb_agg(kept.item order by kept.position) from (
          select item, position from jsonb_array_elements(coalesce(stored.samples, '[]'::jsonb) || jsonb_build_array(sample))
            with ordinality as each(item, position)
          order by position desc limit 64) as kept)
      end;
    recorded := recorded + 1;
  end loop;
  return recorded;
end;
$$;
revoke all on function public.record_tracking_routing_signals(uuid,uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.record_tracking_routing_signals(uuid,uuid,text,jsonb) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261208070000_unread_estimate_samples') on conflict do nothing;
