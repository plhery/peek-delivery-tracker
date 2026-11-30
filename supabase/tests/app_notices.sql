\set ON_ERROR_STOP on
begin;

do $$
begin
  if has_function_privilege('anon', 'public.app_notices()', 'EXECUTE')
      or has_function_privilege('authenticated', 'public.app_notices()', 'EXECUTE')
      or not has_function_privilege('service_role', 'public.app_notices()', 'EXECUTE') then
    raise exception 'Reading the app notices must be reserved to the server';
  end if;
  if has_table_privilege('anon', 'private.app_notices', 'SELECT')
      or has_table_privilege('authenticated', 'private.app_notices', 'SELECT') then
    raise exception 'The app notices must not be readable by clients';
  end if;
end;
$$;

-- Nothing shows by default.
do $$
begin
  if exists (select 1 from public.app_notices()) then raise exception 'No notice is set by default'; end if;
end;
$$;

-- Whether a notice with these values is refused.
create function pg_temp.refused(p_texts jsonb, p_button text default null, p_path text default null,
  p_platforms text[] default array['iphone'], p_versions text[] default null,
  p_min integer default null, p_max integer default null, p_hours numeric default 2)
returns boolean language plpgsql as $$
begin
  insert into private.app_notices (texts, button, website_path, platforms, versions, min_build, max_build, ends_at)
  values (p_texts, p_button, p_path, p_platforms, p_versions, p_min, p_max, now() + make_interval(secs => p_hours * 3600));
  return false;
exception when check_violation or not_null_violation then
  return true;
end;
$$;

do $$
declare
  ok constant jsonb := '{"en": "An update is on its way.", "fr": "Une mise à jour arrive."}';
begin
  if pg_temp.refused(ok) or pg_temp.refused(ok, 'update') or pg_temp.refused(ok, 'website', '/')
      or pg_temp.refused(ok, null, null, array['iphone', 'ipad', 'mac', 'android'], array['1.1.20', '1.4.0'], 7272, 7272)
      or pg_temp.refused('{"en": "x", "pt-br": "y", "zh": "z", "uk": "u"}') then
    raise exception 'A valid notice was refused';
  end if;
  if not pg_temp.refused('{"fr": "Une mise à jour arrive."}') then raise exception 'A notice needs its English text'; end if;
  if not pg_temp.refused('{"en": "x", "xx": "y"}') then raise exception 'A notice holds only the apps'' languages'; end if;
  if not pg_temp.refused('{"en": ""}') then raise exception 'An empty text was set'; end if;
  if not pg_temp.refused('{"en": " padded"}') then raise exception 'A padded text was set'; end if;
  if not pg_temp.refused('{"en": "two\nlines"}') then raise exception 'A text over two lines was set'; end if;
  if not pg_temp.refused(jsonb_build_object('en', repeat('a', 161))) then raise exception 'A long text was set'; end if;
  if not pg_temp.refused('{"en": 3}') then raise exception 'A text that is not one was set'; end if;
  if not pg_temp.refused('["An update is on its way."]') then raise exception 'Texts not by language were set'; end if;
  if not pg_temp.refused(ok, 'call') then raise exception 'An unknown button was set'; end if;
  if not pg_temp.refused(ok, 'website') then raise exception 'A website button needs its page'; end if;
  if not pg_temp.refused(ok, 'update', '/') then raise exception 'Only a website button has a page'; end if;
  if not pg_temp.refused(ok, 'website', 'https://elsewhere.example/') then raise exception 'A website button opens a page of the site'; end if;
  if not pg_temp.refused(ok, 'website', '//elsewhere.example/') then raise exception 'A website button opens a page of the site, not another host'; end if;
  if not pg_temp.refused(ok, 'website', '/a page') then raise exception 'A page with a space was set'; end if;
  if not pg_temp.refused(ok, null, null, array[]::text[]) then raise exception 'A notice is aimed at a platform at least'; end if;
  if not pg_temp.refused(ok, null, null, array['watch']) then raise exception 'An unknown platform was set'; end if;
  if not pg_temp.refused(ok, null, null, array['iphone'], array[]::text[]) then raise exception 'Empty versions were set'; end if;
  if not pg_temp.refused(ok, null, null, array['iphone'], array['latest']) then raise exception 'A version that is not one was set'; end if;
  if not pg_temp.refused(ok, null, null, array['iphone'], array['1.1.20', null]) then raise exception 'A null version was set'; end if;
  if not pg_temp.refused(ok, null, null, array['iphone'], null, 7300, 7272) then raise exception 'Builds run from the first to the last'; end if;
  if not pg_temp.refused(ok, null, null, array['iphone'], null, 0) then raise exception 'Builds count from 1'; end if;
  if not pg_temp.refused(ok, null, null, array['iphone'], null, null, null, -1) then raise exception 'A notice ends after it starts'; end if;
  if not pg_temp.refused(ok, null, null, array['iphone'], null, null, null, 24 * 31) then raise exception 'A notice lasts 30 days at most'; end if;
end;
$$;

truncate private.app_notices;

-- The server reads the notices showing now and those starting within the hour, the newest first, never one ended.
insert into private.app_notices (texts, platforms, starts_at, ends_at) values
  ('{"en": "ended"}', array['iphone'], now() - interval '2 hours', now() - interval '1 minute'),
  ('{"en": "older"}', array['iphone'], now() - interval '2 hours', now() + interval '1 hour'),
  ('{"en": "newer"}', array['android'], now() - interval '1 hour', now() + interval '1 hour'),
  ('{"en": "soon"}', array['mac'], now() + interval '30 minutes', now() + interval '2 hours'),
  ('{"en": "later"}', array['ipad'], now() + interval '3 hours', now() + interval '5 hours');

do $$
declare read text;
begin
  select string_agg(n.texts->>'en', ',' order by ordinality) into read
  from public.app_notices() with ordinality n;
  if read is distinct from 'soon,newer,older' then raise exception 'Notices read: expected soon,newer,older, got %', read; end if;
end;
$$;

-- Ending a notice, started or not, takes it off at once.
update private.app_notices set starts_at = least(starts_at, now()), ends_at = now() where texts->>'en' in ('older', 'soon');
do $$
declare read text;
begin
  select string_agg(n.texts->>'en', ',') into read from public.app_notices() n;
  if read is distinct from 'newer' then raise exception 'Ended notices still read: %', read; end if;
end;
$$;

rollback;
