-- The scans' triggers call this at every save of a parcel, mostly with nothing dropped or moved. As an SQL function it was
-- planned again at each call; this one keeps its plan and ends at once when there is nothing to do. The rule is the same.
create or replace function public.release_dropped_watermarks(p_package_ids uuid[], p_marks timestamptz[])
returns void
language plpgsql
set search_path = pg_catalog
as $$
begin
  if p_package_ids is null then return; end if;
  with dropped as (
    select distinct dropped.package_id, dropped.mark
    from unnest(p_package_ids, p_marks) as dropped(package_id, mark)
    where dropped.package_id is not null and dropped.mark is not null
  ), released as (
    select parcel.id, (
      select max(event.occurred_at) from public.tracking_events event
      where event.package_id = parcel.id and event.occurred_at < dropped.mark
        and public.is_scan_row(event.provider_event_id, event.raw_data)
    ) as newest
    from dropped
    join public.packages parcel on parcel.id = dropped.package_id
    where public.routing_watermark(parcel.carrier_data) = dropped.mark
      and not exists (
        select 1 from public.tracking_events event
        where event.package_id = parcel.id and event.occurred_at = dropped.mark
          and public.is_scan_row(event.provider_event_id, event.raw_data)
      )
  )
  update public.packages parcel set carrier_data = case
    when released.newest is null then parcel.carrier_data #- '{routing,last_event_at}'
    else jsonb_set(parcel.carrier_data, '{routing,last_event_at}',
      to_jsonb(to_char(released.newest at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')))
  end
  from released
  where parcel.id = released.id;
end;
$$;

insert into public.applied_migrations (name) values ('20261228053300_watermark_rule_only_when_scans_go') on conflict do nothing;
