-- Notices the server shows at the top of the parcel list in the iPhone, Mac and Android apps (appNotices.ts): one or
-- two short sentences in each of the apps' languages, English required as the fallback, and an optional button that
-- opens the app's store page (`update`) or a page of the site (`website`, at `website_path`). A notice is aimed at
-- platforms and, optionally, at app versions and a range of builds, and shows from `starts_at` until `ends_at`.
-- Nothing shows unless a lane sets one, on the maintainer's go, with `scripts/app-notice.mjs`, which previews it first.
-- A notice is never edited: ending it and setting another gives the new one its own id, which an app that hid the old
-- one shows again.

create function private.app_notice_texts_valid(p_texts jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_texts) = 'object' and p_texts ? 'en' and not exists (
    select 1 from jsonb_each(p_texts) as entry(language, text)
    where entry.language not in ('en', 'fr', 'de', 'es', 'it', 'pl', 'pt', 'pt-br', 'ru', 'zh')
      or jsonb_typeof(entry.text) <> 'string'
      or length(entry.text #>> '{}') not between 1 and 160
      or entry.text #>> '{}' <> btrim(entry.text #>> '{}')
      or entry.text #>> '{}' ~ '[[:cntrl:]]'
  );
$$;

create function private.app_notice_versions_valid(p_versions text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select cardinality(p_versions) between 1 and 20 and not exists (
    select 1 from unnest(p_versions) as version
    where version is null or version !~ '^[0-9]{1,4}(\.[0-9]{1,4}){1,3}$'
  );
$$;

create table private.app_notices (
  id uuid primary key default gen_random_uuid(),
  texts jsonb not null check (private.app_notice_texts_valid(texts)),
  button text check (button in ('update', 'website')),
  website_path text check (website_path ~ '^/[^[:space:][:cntrl:]]{0,200}$' and website_path !~ '^//'),
  platforms text[] not null check (
    cardinality(platforms) between 1 and 4
    and platforms <@ array['iphone', 'ipad', 'mac', 'android']
  ),
  versions text[] check (versions is null or private.app_notice_versions_valid(versions)),
  min_build integer check (min_build > 0),
  max_build integer check (max_build > 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  check ((button is not distinct from 'website') = (website_path is not null)),
  check (min_build <= max_build),
  check (ends_at >= starts_at),
  -- A forgotten notice goes by itself.
  check (ends_at <= starts_at + interval '30 days')
);
alter table private.app_notices enable row level security;
revoke all on private.app_notices from public, anon, authenticated;
revoke all on function private.app_notice_texts_valid(jsonb) from public, anon, authenticated;
revoke all on function private.app_notice_versions_valid(text[]) from public, anon, authenticated;

comment on table private.app_notices is
  'Notices shown at the top of the apps'' parcel list, set by scripts/app-notice.mjs on the maintainer''s go (appNotices.ts).';

-- The notices showing now or within the hour, the newest first, for the server to aim at each app (appNotices.ts).
create function public.app_notices()
returns table(
  id uuid, texts jsonb, button text, website_path text, platforms text[], versions text[],
  min_build integer, max_build integer, starts_at timestamptz, ends_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select n.id, n.texts, n.button, n.website_path, n.platforms, n.versions, n.min_build, n.max_build, n.starts_at, n.ends_at
  from private.app_notices n
  where n.ends_at > now() and n.starts_at < now() + interval '1 hour'
  order by n.starts_at desc, n.created_at desc
  limit 20;
$$;

revoke all on function public.app_notices() from public, anon, authenticated;
grant execute on function public.app_notices() to service_role;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261129180000_app_notices') on conflict do nothing;
