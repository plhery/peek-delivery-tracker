-- Keep browser, APNs, Live Activity and shared-link subscriptions, and the apps' notices, in Ukrainian too.
-- Apply before deploying clients that can register uk subscriptions.
alter table public.push_subscriptions
  drop constraint push_subscriptions_locale_check,
  add constraint push_subscriptions_locale_check
    check (locale in ('en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'));
alter table public.native_push_devices
  drop constraint native_push_devices_locale_check,
  add constraint native_push_devices_locale_check
    check (locale in ('en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'));
alter table public.live_activity_devices
  drop constraint live_activity_devices_locale_check,
  add constraint live_activity_devices_locale_check
    check (locale in ('en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'));
alter table public.live_activity_update_tokens
  drop constraint live_activity_update_tokens_locale_check,
  add constraint live_activity_update_tokens_locale_check
    check (locale in ('en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'));
alter table public.parcel_link_alerts
  drop constraint parcel_link_alerts_locale_check,
  add constraint parcel_link_alerts_locale_check
    check (locale in ('en', 'de', 'fr', 'it', 'es', 'pt', 'pt-br', 'pl', 'ru', 'zh', 'uk'));

create or replace function private.app_notice_texts_valid(p_texts jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_typeof(p_texts) = 'object' and p_texts ? 'en' and not exists (
    select 1 from jsonb_each(p_texts) as entry(language, text)
    where entry.language not in ('en', 'fr', 'de', 'es', 'it', 'pl', 'pt', 'pt-br', 'ru', 'zh', 'uk')
      or jsonb_typeof(entry.text) <> 'string'
      or length(entry.text #>> '{}') not between 1 and 160
      or entry.text #>> '{}' <> btrim(entry.text #>> '{}')
      or entry.text #>> '{}' ~ '[[:cntrl:]]'
  );
$$;
revoke all on function private.app_notice_texts_valid(jsonb) from public, anon, authenticated;
notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261130190000_add_uk_locale') on conflict do nothing;
