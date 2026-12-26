-- How long pages take to open for their readers (POST /api/public/opening-times), counted only while the privacy notice
-- says so (OPENING_WINDOW, src/lib/openingTimesConfig.ts).
--
-- metrics.opening_times: each UTC day, kind of page, device and visit, how many openings reached each of three moments
-- in each range of time: the server's first byte (answered), the page's answer (shown) and its buttons (works). Range 0
-- is under 0.2 s, 1 to 0.5, 2 to 1, 3 to 2, 4 to 3, 5 to 4, 6 to 5, 7 to 10, 8 longer, and 9 a reader who left before.
-- Counts only, 480 rows a day at most: no address, id or anything else that names a reader.

create table metrics.opening_times (
  day date not null,
  page text not null check (page in ('parcel', 'front', 'carrier', 'list')),
  device text not null check (device in ('phone', 'computer')),
  visit text not null check (visit in ('first', 'again')),
  moment text not null check (moment in ('answered', 'shown', 'works')),
  range smallint not null check (range between 0 and 9),
  openings integer not null check (openings > 0),
  primary key (day, page, device, visit, moment, range)
);
revoke all on metrics.opening_times from public, anon, authenticated;
grant select on metrics.opening_times to metrics_reader;

comment on table metrics.opening_times is
  'Openings of pages each UTC day, by page, device, first visit or not, and moment, in ranges of time: 0 under 0.2 s, 1 to 0.5, 2 to 1, 3 to 2, 4 to 3, 5 to 4, 6 to 5, 7 to 10, 8 longer, 9 left before.';

create function public.record_opening_times(p_page text, p_device text, p_visit text, p_answered smallint, p_shown smallint, p_works smallint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_page is null or p_page not in ('parcel', 'front', 'carrier', 'list')
      or p_device is null or p_device not in ('phone', 'computer')
      or p_visit is null or p_visit not in ('first', 'again')
      or p_answered is null or p_answered not between 0 and 8
      or p_shown is null or p_shown not between 0 and 9
      or p_works is null or p_works not between 0 and 9 then
    raise exception 'Invalid opening' using errcode = '22023';
  end if;
  insert into metrics.opening_times as counted (day, page, device, visit, moment, range, openings)
  values ((now() at time zone 'UTC')::date, p_page, p_device, p_visit, 'answered', p_answered, 1),
    ((now() at time zone 'UTC')::date, p_page, p_device, p_visit, 'shown', p_shown, 1),
    ((now() at time zone 'UTC')::date, p_page, p_device, p_visit, 'works', p_works, 1)
  on conflict (day, page, device, visit, moment, range) do update set openings = counted.openings + 1;
end;
$$;
revoke all on function public.record_opening_times(text, text, text, smallint, smallint, smallint) from public, anon, authenticated;
grant execute on function public.record_opening_times(text, text, text, smallint, smallint, smallint) to service_role;

insert into public.applied_migrations (name) values ('20261226170000_opening_times') on conflict do nothing;
notify pgrst, 'reload schema';
