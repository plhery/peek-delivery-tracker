-- One parcel under two numbers, across two carriers read through one tracking adapter: Quickpac's box numbers are
-- read through Planzer's API, so a Quickpac box and the Planzer shipment that lists it as its one box are one parcel.
-- The server passes the carriers read through another's adapter, by that adapter (`p_families`, {"quickpac":
-- "planzer"}); a carrier it does not name is its own. The carrier's merge compares those; parcels whose scans alone
-- match are still suggested, and merged, under one carrier only.

-- The merge itself takes the families too, in place: both parcels under one carrier or two the families read through
-- one adapter. Everything else in it stays as it is.
do $migration$
declare
  definition text := pg_get_functiondef('private.merge_same_parcel(uuid,uuid,text)'::regprocedure);
  header constant text := 'private.merge_same_parcel(p_kept_id uuid, p_absorbed_id uuid, p_reason text)';
  check_carrier constant text := 'or kept.carrier is distinct from absorbed.carrier';
begin
  if (length(definition) - length(replace(definition, header, ''))) / length(header) <> 1
      or (length(definition) - length(replace(definition, check_carrier, ''))) / length(check_carrier) <> 1 then
    raise exception 'private.merge_same_parcel is not the function this migration extends';
  end if;
  definition := replace(definition, header,
    'private.merge_same_parcel(p_kept_id uuid, p_absorbed_id uuid, p_reason text, p_families jsonb DEFAULT ''{}''::jsonb)');
  definition := replace(definition, check_carrier,
    'or coalesce(p_families ->> kept.carrier, kept.carrier) is distinct from coalesce(p_families ->> absorbed.carrier, absorbed.carrier)');
  drop function private.merge_same_parcel(uuid, uuid, text);
  execute definition;
end;
$migration$;

drop function public.merge_same_parcels(uuid);

-- After a check stored news: merges the account's parcels the carrier ties to one box, under one carrier or two the
-- families read through one adapter, refreshes the suggestions, and says how many it merged.
create function public.merge_same_parcels(p_user_id uuid, p_families jsonb default '{}'::jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  families constant jsonb := case when jsonb_typeof(p_families) = 'object' then p_families else '{}'::jsonb end;
  pair record;
  merged integer := 0;
begin
  if p_user_id is null then
    return 0;
  end if;
  for pair in
    with candidates as (
      select p.id, p.created_at, coalesce(families ->> p.carrier, p.carrier) as family,
        upper(regexp_replace(p.tracking_number, '\s', '', 'g')) as number,
        private.same_parcel_box(p.carrier_data) as box,
        p.carrier_data ?| array['shipment_number', 'piece_numbers'] as has_facts,
        p.carrier_data ? 'original_package_id' as linked
      from public.packages p
      where p.user_id = p_user_id and p.archived_at is null and not p.one_off
        and not coalesce(p.carrier_data, '{}'::jsonb) ? 'merged_package_id'
    )
    select
      case when other.linked or (not one.linked and (other.created_at, other.id) < (one.created_at, one.id))
        then other.id else one.id end as kept_id,
      case when other.linked or (not one.linked and (other.created_at, other.id) < (one.created_at, one.id))
        then one.id else other.id end as absorbed_id
    from candidates one
    join candidates other on other.family = one.family and other.id > one.id
    where not (one.linked and other.linked)
      and ((one.box is not null and other.box is not null and one.box = other.box)
        or (one.number = one.box[1] and not other.has_facts and other.number = one.box[2])
        or (other.number = other.box[1] and not one.has_facts and one.number = other.box[2]))
      and not private.parcels_are_kept_apart(one.id, other.id)
    order by least(one.created_at, other.created_at), greatest(one.created_at, other.created_at)
  loop
    if private.merge_same_parcel(pair.kept_id, pair.absorbed_id, 'carrier', families) then
      merged := merged + 1;
    end if;
  end loop;
  perform private.refresh_same_parcel_suggestions(p_user_id);
  return merged;
end;
$$;

revoke all on function private.merge_same_parcel(uuid, uuid, text, jsonb) from public, anon, authenticated;
revoke all on function public.merge_same_parcels(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.merge_same_parcels(uuid, jsonb) to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261204131500_same_parcel_merge_shared_adapter') on conflict do nothing;
