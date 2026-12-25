-- How soon a parcel somebody adds shows news. metrics.goals_daily tells who found a first scan, and nothing told how long
-- its reader waited for it: a slow first check, or a queue before it, showed in no figure. metrics.first_news_days keeps
-- each UTC day's parcels by the time to their first status, and to their first real scan.
-- See docs/OBSERVABILITY.md.
--
-- A lookup had nowhere to say where it was made; its link now keeps that, as the server reads it off the request. An
-- account's parcel names its sign-in already (packages.added_session). This goes before the server that writes it.

alter table public.parcel_links add column if not exists looked_up_on text
  constraint parcel_links_looked_up_on_check check (looked_up_on in ('web', 'apple', 'android'));
comment on column public.parcel_links.looked_up_on is
  'Where a lookup was made: the website, or an app of Apple''s or Android''s. Only counted (metrics.first_news_days). NULL for a link an account shared, and for a lookup made before links said so.';

-- Called once a lookup is made, with its link in the body: no link's id stands in a logged address.
create function public.note_lookup_app(p_link_id text, p_app text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.parcel_links set looked_up_on = p_app
  where id = p_link_id and owner_key_hash is not null and looked_up_on is null;
$$;

create table metrics.first_news_days (
  day date not null,
  added text not null check (added in ('lookup', 'hand', 'assistant', 'email')),
  app text not null check (app in ('web', 'apple', 'android', 'unknown')),
  news text not null check (news in ('status', 'scan')),
  parcels integer not null check (parcels > 0),
  at_once integer not null,
  within_minute integer not null,
  within_ten_minutes integer not null,
  within_day integer not null,
  not_in_day integer not null,
  carrier_down integer not null,
  primary key (day, added, app, news),
  check (least(at_once, within_minute, within_ten_minutes, within_day, not_in_day, carrier_down) >= 0
    and at_once + within_minute + within_ten_minutes + within_day + not_in_day + carrier_down = parcels)
);
comment on table metrics.first_news_days is
  'Parcels added each UTC day, by how long they took to show news. Each parcel is in one of the six counts from at_once to carrier_down. Orders, and parcels an app imported from a shop, are left out. Counted once, a day after the day is over.';
comment on column metrics.first_news_days.added is
  'lookup: without an account, kept in one since or not. hand: typed, pasted or scanned into an account. assistant, email: into an account, by an assistant or from an email.';
comment on column metrics.first_news_days.app is
  'Where it was added. unknown: a lookup made before links said so, a sign-in that is over, an assistant or an email.';
comment on column metrics.first_news_days.news is
  'status: anything the carrier says, an announced label included. scan: a scan past the announcement.';
comment on column metrics.first_news_days.at_once is 'Within 3 seconds: mostly parcels Peek knew already.';
comment on column metrics.first_news_days.within_minute is 'After more than 3 seconds, within a minute.';
comment on column metrics.first_news_days.within_ten_minutes is 'After more than a minute, within ten.';
comment on column metrics.first_news_days.within_day is 'After more than ten minutes, within 24 hours.';
comment on column metrics.first_news_days.not_in_day is 'None in 24 hours.';
comment on column metrics.first_news_days.carrier_down is
  'None within a minute, whatever came later, from a carrier whose site was down or refused every lookup for half that day or more (metrics.carrier_health_days). In none of the other counts.';

create function metrics.record_first_news(p_day date)
returns void
language plpgsql
security definer
set search_path = ''
set plan_cache_mode = 'force_custom_plan'
as $$
declare
  starts constant timestamptz := p_day::timestamp at time zone 'UTC';
  ends constant timestamptz := (p_day + 1)::timestamp at time zone 'UTC';
begin
  -- Once its last parcel is a day old, and never again: parcels deleted since would change the past.
  if ends + interval '1 day' > now() or exists (select 1 from metrics.first_news_days as kept where kept.day = p_day) then
    return;
  end if;

  with new_parcel as materialized (
    -- A lookup is its link, whether it made the parcel or found it there. One kept in an account since is the parcel's
    -- first link: any other is one its owner shared.
    select link.created_at as added_at, link.package_id, package.carrier, 'lookup' as added,
      coalesce(link.looked_up_on, 'unknown') as app
    from public.parcel_links as link
    join public.packages as package on package.id = link.package_id
    where link.created_at >= starts and link.created_at < ends
      and package.shop_site is null and package.shop_wait_id is null
      and case when package.added_by = 'lookup'
        then not exists (select 1 from public.parcel_links as earlier
          where earlier.package_id = link.package_id and (earlier.created_at, earlier.id) < (link.created_at, link.id))
          -- Kept while another lookup followed its parcel: its scans are copies, stored when it was kept
          -- (claim_parcel_link), and no longer say when it first showed them.
          and not exists (select 1 from public.tracking_events as copied
            where copied.package_id = package.id and copied.created_at = package.created_at and copied.stage <> 'pending')
        else link.owner_key_hash is not null and link.created_by is null end
    union all
    select package.created_at, package.id, package.carrier,
      case when package.added_by in ('assistant', 'email') then package.added_by else 'hand' end,
      -- As the server names an app (nativeVerification.ts).
      case when session.user_agent is null then 'unknown'
        when session.user_agent ~* 'okhttp' then 'android'
        when session.user_agent ~* 'CFNetwork' then 'apple'
        else 'web' end
    from public.packages as package
    left join auth.sessions as session on session.id = package.added_session
    where package.created_at >= starts and package.created_at < ends
      and package.user_id is not null and package.shop_wait_id is null
      and coalesce(package.added_by, 'hand') not in ('lookup', 'link', 'shop')
  ), waited as (
    select new_parcel.added, new_parcel.app, shown.news, extract(epoch from shown.at - new_parcel.added_at) as seconds,
      coalesce(health.minutes_down + health.minutes_challenged >= 720, false) as down
    from new_parcel
    left join metrics.carrier_health_days as health on health.day = p_day and health.carrier = new_parcel.carrier
    -- When its first row was stored, which is when its page could first show it.
    left join lateral (
      select min(event.created_at) filter (where event.stage <> 'pending') as status,
        min(event.created_at) filter (where event.stage not in ('pending', 'registered')) as scan
      from public.tracking_events as event
      where event.package_id = new_parcel.package_id and event.created_at <= new_parcel.added_at + interval '1 day'
    ) as stored on true
    cross join lateral (values ('status', stored.status), ('scan', stored.scan)) as shown (news, at)
    where new_parcel.carrier !~ '-order$'
  )
  insert into metrics.first_news_days (day, added, app, news, parcels, at_once, within_minute, within_ten_minutes, within_day,
    not_in_day, carrier_down)
  select p_day, waited.added, waited.app, waited.news, count(*),
    count(*) filter (where waited.seconds <= 3),
    count(*) filter (where waited.seconds > 3 and waited.seconds <= 60),
    count(*) filter (where waited.seconds > 60 and waited.seconds <= 600 and not waited.down),
    count(*) filter (where waited.seconds > 600 and not waited.down),
    count(*) filter (where waited.seconds is null and not waited.down),
    count(*) filter (where (waited.seconds > 60 or waited.seconds is null) and waited.down)
  from waited
  group by waited.added, waited.app, waited.news;
end;
$$;
comment on function metrics.record_first_news(date) is
  'Counts one UTC day into metrics.first_news_days, once it has been over for a day and only the first time.';

-- The scheduled sync's daily counts: the carriers' measures of the day before, and the first news of the day before that,
-- each with the days of its last week still missing.
create or replace function public.record_carrier_quality()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  today constant date := (now() at time zone 'UTC')::date;
  missed text;
begin
  for back in 1..7 loop
    -- One day that fails keeps no other from being counted.
    begin
      perform metrics.record_carrier_quality(today - back);
    exception when others then
      missed := concat_ws(', ', missed, format('%s (%s)', today - back, sqlstate));
    end;
    begin
      perform metrics.record_first_news(today - back - 1);
    exception when others then
      missed := concat_ws(', ', missed, format('first news of %s (%s)', today - back - 1, sqlstate));
    end;
  end loop;
  return missed;
end;
$$;

revoke all on function public.note_lookup_app(text, text) from public, anon, authenticated;
grant execute on function public.note_lookup_app(text, text) to service_role;
revoke all on metrics.first_news_days from public, anon, authenticated;
revoke all on function metrics.record_first_news(date) from public;
grant select on metrics.first_news_days to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261226053100_first_news_days') on conflict do nothing;
