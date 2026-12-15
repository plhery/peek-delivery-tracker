-- A parcel its owner marked as delivered when the carrier never said so.
--
-- packages.marked_delivered_at is when the owner marked it. The apps then show the parcel as delivered, the
-- schedule no longer checks it (src/server/supabase.ts reads open parcels without one), and it is put away with
-- the delivered ones. The mark is not a scan: tracking_events keep only what carriers said. The carrier's word wins:
-- a stored row that says delivered or returned, or a scan newer than the mark, takes the mark away, and a parcel
-- whose newest scan says delivered or returned is served without it. A guest's mark stays on the device that made it.
--
-- Apply this before deploying the server that reads marked_delivered_at. The server before it keeps working on
-- this schema: it names the columns it reads.

alter table public.packages add column marked_delivered_at timestamptz;
comment on column public.packages.marked_delivered_at is
  'When the owner marked the parcel as delivered, which its carrier never said. Null otherwise. Not a scan.';
grant select (marked_delivered_at) on public.packages to authenticated;

create function public.set_owned_package_delivered(
  p_package_id uuid,
  p_delivered boolean
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  actor_id uuid := auth.uid();
  changed boolean;
begin
  if actor_id is null then
    raise exception 'Authentication is required' using errcode = '42501';
  end if;
  if p_delivered is null then
    raise exception 'Invalid delivered mark' using errcode = '22023';
  end if;
  -- Marking again keeps the first moment.
  update public.packages
  set marked_delivered_at = case when p_delivered then coalesce(marked_delivered_at, now()) end
  where id = p_package_id and user_id = actor_id
  returning true into changed;
  return coalesce(changed, false);
end;
$$;

revoke all on function public.set_owned_package_delivered(uuid, boolean) from public, anon;
grant execute on function public.set_owned_package_delivered(uuid, boolean) to authenticated;

comment on function public.set_owned_package_delivered(uuid, boolean) is
  'Marks one of the current account''s parcels as delivered, or takes the mark back.';

-- What a carrier says after the mark wins over it, however the row arrives: a check, a merge, a claim.
create function public.drop_overtaken_delivered_marks()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog
as $$
begin
  update public.packages parcel
  set marked_delivered_at = null
  from (
    select arrived.package_id,
      bool_or(arrived.stage in ('delivered', 'returned')) as settled,
      max(arrived.occurred_at) filter (where public.is_scan_row(coalesce(arrived.provider_event_id, ''), arrived.raw_data)) as newest
    from new_events arrived
    where coalesce(arrived.provider_event_id, '') not like 'app:%'
    group by arrived.package_id
  ) said
  where parcel.id = said.package_id
    and parcel.marked_delivered_at is not null
    and (said.settled or said.newest > parcel.marked_delivered_at);
  return null;
end;
$$;

revoke all on function public.drop_overtaken_delivered_marks() from public, anon, authenticated;

create trigger tracking_events_drop_overtaken_delivered_marks
after insert on public.tracking_events
referencing new table as new_events
for each statement execute function public.drop_overtaken_delivered_marks();

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261215180000_marked_delivered') on conflict do nothing;
