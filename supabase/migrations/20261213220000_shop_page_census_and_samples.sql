-- Import from shops: what the phone's reader saw of a shop's page it didn't understand, so a change to the shop's
-- pages shows without anyone sending one, and the masked pages readers chose to send.
--
-- A census row counts the reads of one day that ended on a page made the same way (its fingerprint and its path's
-- shape), per site, platform, app build, outcome and rules version: what the page is made of, in counts and shapes,
-- without its words. A sample is a page a reader chose to send, masked on the phone (every word and number turned
-- into its shape, its pictures grey): its layout and a picture of it. Neither names an account, a device or an
-- address. Census rows are deleted after 90 days, samples after 30.
--
-- Apply this before deploying the server that uses it. The server before it keeps working on this schema: it never
-- calls the new functions.

create table public.shop_page_census (
  day date not null default (pg_catalog.now() at time zone 'utc')::date,
  shop text not null check (shop ~ '^[a-z0-9-]{2,32}$'),
  site text not null check (char_length(site) <= 40 and site ~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  platform text not null check (platform in ('apple', 'android', 'web')),
  app_build text not null default '' check (char_length(app_build) <= 40),
  outcome text not null check (outcome in ('not_understood', 'failed')),
  page text not null check (page in ('orders', 'track', 'other')),
  path text not null default '' check (char_length(path) <= 300),
  fingerprint text not null check (fingerprint ~ '^[0-9a-f]{8}$'),
  rules_version text not null default '' check (char_length(rules_version) <= 40),
  -- The newest census of the page: its counts and shapes (contracts/openapi.json, ShopPageCensus).
  census jsonb not null check (jsonb_typeof(census) = 'object' and octet_length(census::text) <= 32768),
  reads integer not null default 1 check (reads > 0),
  first_at timestamptz not null default pg_catalog.now(),
  last_at timestamptz not null default pg_catalog.now(),
  primary key (day, site, platform, app_build, outcome, page, path, fingerprint, rules_version)
);
alter table public.shop_page_census enable row level security;
revoke all on table public.shop_page_census from public, anon, authenticated;
grant select, insert, update, delete on table public.shop_page_census to service_role;

create table public.shop_page_samples (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default pg_catalog.now(),
  shop text not null check (shop ~ '^[a-z0-9-]{2,32}$'),
  site text not null check (char_length(site) <= 40 and site ~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  platform text not null check (platform in ('apple', 'android', 'web')),
  app_build text check (char_length(app_build) <= 40),
  -- Why the reader sent it: the read failed, didn't understand the page, or the reader saw something missing.
  why text not null check (why in ('failed', 'not_understood', 'missing')),
  page text not null check (page in ('orders', 'track', 'other')),
  rules_version text check (char_length(rules_version) <= 40),
  census jsonb not null check (jsonb_typeof(census) = 'object' and octet_length(census::text) <= 32768),
  -- The masked page's elements, kept attributes and masked text; cut when the page was longer.
  layout text not null check (octet_length(layout) <= 2000000),
  layout_cut boolean not null default false,
  -- A JPEG of the masked page as the phone showed it.
  screenshot bytea check (octet_length(screenshot) <= 2000000),
  reviewed_at timestamptz,
  review_note text check (char_length(review_note) <= 2000)
);
create index shop_page_samples_created_idx on public.shop_page_samples(created_at desc);
alter table public.shop_page_samples enable row level security;
revoke all on table public.shop_page_samples from public, anon, authenticated;
grant select, insert, update, delete on table public.shop_page_samples to service_role;

-- Counts a read that ended on a page the reader didn't understand, keeping the page's newest census. Nothing is kept
-- past 5000 rows in a day, so no client can fill the table.
create function public.record_shop_page_census(p_census jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  today constant date := (pg_catalog.now() at time zone 'utc')::date;
begin
  if (select pg_catalog.count(*) from public.shop_page_census where day = today) >= 5000 then
    return;
  end if;
  insert into public.shop_page_census as kept (
    day, shop, site, platform, app_build, outcome, page, path, fingerprint, rules_version, census
  ) values (
    today, p_census->>'shop', p_census->>'site', p_census->>'platform', coalesce(p_census->>'app_build', ''),
    p_census->>'outcome', p_census->>'page', coalesce(p_census->>'path', ''), p_census->>'fingerprint',
    coalesce(p_census->>'rules_version', ''), p_census->'census'
  )
  on conflict (day, site, platform, app_build, outcome, page, path, fingerprint, rules_version) do update set
    reads = kept.reads + 1,
    last_at = pg_catalog.now(),
    census = excluded.census;
end;
$$;

-- Keeps a page a reader sent: `stored`, or `full` when 200 came in the last day, and nothing is kept.
create function public.record_shop_page_sample(p_sample jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select pg_catalog.count(*) from public.shop_page_samples where created_at > pg_catalog.now() - interval '1 day'
  ) >= 200 then
    return 'full';
  end if;
  insert into public.shop_page_samples (
    shop, site, platform, app_build, why, page, rules_version, census, layout, layout_cut, screenshot
  ) values (
    p_sample->>'shop', p_sample->>'site', p_sample->>'platform', p_sample->>'app_build', p_sample->>'why',
    p_sample->>'page', p_sample->>'rules_version', p_sample->'census', p_sample->>'layout',
    coalesce((p_sample->>'layout_cut')::boolean, false),
    case when p_sample->>'screenshot' is null then null else pg_catalog.decode(p_sample->>'screenshot', 'base64') end
  );
  return 'stored';
end;
$$;

-- Deletes census rows older than 90 days and samples older than 30, reviewed or not. Answers how many of each.
create function public.forget_old_shop_pages()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  census integer;
  samples integer;
begin
  delete from public.shop_page_census where day < (pg_catalog.now() at time zone 'utc')::date - 90;
  get diagnostics census = row_count;
  delete from public.shop_page_samples where created_at < pg_catalog.now() - interval '30 days';
  get diagnostics samples = row_count;
  return pg_catalog.jsonb_build_object('census', census, 'samples', samples);
end;
$$;

revoke all on function public.record_shop_page_census(jsonb), public.record_shop_page_sample(jsonb),
  public.forget_old_shop_pages() from public, anon, authenticated;
grant execute on function public.record_shop_page_census(jsonb), public.record_shop_page_sample(jsonb),
  public.forget_old_shop_pages() to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261213220000_shop_page_census_and_samples') on conflict do nothing;
