-- A friend's card tells of the parcels its owner's own apps show as delivered: one its owner marked as delivered
-- (packages.marked_delivered_at) arrives at its mark, and one whose carrier logs the round's last scans after its
-- delivery stays delivered, as packages.current_stage keeps it. The card's counts come from the server, which reads the
-- same mark (withSharedPassports in src/server/friends.ts).
create or replace function private.friend_card(p_owner uuid)
returns jsonb language sql stable security definer set search_path = pg_catalog as $$
  with journeys as (
    select min(e.occurred_at) filter (where e.stage::text = 'delivered') delivered,
      -- What the carrier said wins over a mark: a delivered or returned parcel is read without it.
      case when p.current_stage::text in ('delivered', 'returned') then null else p.marked_delivered_at end marked,
      p.current_stage::text stage
    from public.packages p left join public.tracking_events e on e.package_id = p.id
    where p.user_id = p_owner and (p.current_stage::text = 'delivered' or p.marked_delivered_at is not null)
    group by p.id
  ), arrivals as (
    select least(delivered, marked) arrived from journeys where stage = 'delivered' or marked is not null
  )
  select jsonb_build_object(
    'id', f.id, 'nickname', f.nickname, 'sharesStats', f.share_stats, 'sharesCountries', f.share_countries,
    'arrivedThisWeek', case when f.share_arrival then exists (select 1 from arrivals
      where arrived >= date_trunc('week', now() at time zone 'UTC') at time zone 'UTC' and arrived <= now())
      else null end
  ) from public.friend_profiles f where f.user_id = p_owner;
$$;
revoke all on function private.friend_card(uuid) from public, anon, authenticated;

insert into public.applied_migrations (name) values ('20261222163000_friend_cards_count_marked_deliveries') on conflict do nothing;
