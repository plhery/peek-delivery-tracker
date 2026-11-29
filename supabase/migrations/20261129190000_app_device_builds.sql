-- The build of the app each phone, tablet or computer last called from, read from the user-agent of the calls that
-- name its notification token: an account's registration (POST /api/push/devices) and a parcel link's alert
-- (PUT /api/public/parcels/{id}/app-alerts). `device` is iphone, ipad or mac from the name an account's registration
-- gives, android for the Android app, and null when nothing says. The server reaches the iPhones and iPads of an app
-- build with a known bug through it (src/server/appBugNotices.ts): `bug_notice_at` and `fixed_notice_at` record when
-- each notice went, at most once each, and `bug_notice_path` what found the device. Rows unseen for 90 days go.

create table public.app_device_builds (
  token text primary key check (char_length(token) between 1 and 4096),
  transport text not null check (transport in ('apns', 'fcm', 'unifiedpush', 'inbox')),
  environment text not null default 'production' check (environment in ('development', 'production')),
  locale text not null default 'en' check (char_length(locale) <= 16),
  build text not null check (build ~ '^[A-Za-z0-9._-]{1,40}$'),
  device text check (device in ('iphone', 'ipad', 'mac', 'android')),
  device_id uuid,
  seen_at timestamptz not null default now(),
  bug_notice_at timestamptz,
  bug_notice_path text check (bug_notice_path in ('a', 'b', 'c')),
  fixed_notice_at timestamptz
);
create index app_device_builds_seen_at on public.app_device_builds (seen_at);
create index app_device_builds_build on public.app_device_builds (build) where device in ('iphone', 'ipad');
alter table public.app_device_builds enable row level security;
revoke all on public.app_device_builds from public, anon, authenticated;
grant all on public.app_device_builds to service_role;
comment on table public.app_device_builds is
  'Each notification token''s last app build and device kind, and the bug notices sent to it (src/server/appBugNotices.ts).';

-- The switches of those notices, read by the server every 30 seconds: `plain_taps` (a parcel notification to a device
-- on a build with the bug names no parcel, so a tap opens the list), `bug` (the notice that the build has the bug) and
-- `fixed` (the notice that the App Store has the fix). All start off.
create table public.app_notice_switches (
  notice text primary key check (notice in ('plain_taps', 'bug', 'fixed')),
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.app_notice_switches (notice) values ('plain_taps'), ('bug'), ('fixed');
alter table public.app_notice_switches enable row level security;
revoke all on public.app_notice_switches from public, anon, authenticated;
grant all on public.app_notice_switches to service_role;
comment on table public.app_notice_switches is
  'Switches for the app bug notices (src/server/appBugNotices.ts): update enabled by notice.';

insert into public.applied_migrations (name) values ('20261129190000_app_device_builds') on conflict do nothing;
notify pgrst, 'reload schema';
