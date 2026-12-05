-- Which parts of a carrier's page are read (POST /api/public/page-reads).
--
-- metrics.carrier_page_reads: each UTC day, page and language, how many readings reached each part: 0 the page
-- opened (with its script), 1 its lead and tracker, then 2 for its first `## ` section, 3 for the next and so on. A part
-- counts once a reading has held it in view for three seconds. Counts only: no address, id or anything else that
-- names a reader.

create table metrics.carrier_page_reads (
  day date not null,
  page text not null check (page ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  language text not null check (language ~ '^[a-z]{2}(-[a-z]{2})?$'),
  section smallint not null check (section between 0 and 30),
  reads integer not null check (reads > 0),
  primary key (day, page, language, section)
);
revoke all on metrics.carrier_page_reads from public, anon, authenticated;
grant select on metrics.carrier_page_reads to metrics_reader;

comment on table metrics.carrier_page_reads is
  'Readings of carrier pages each UTC day, by page, language and part: 0 opened, 1 lead, 2.. the ## sections in order.';

create function public.record_carrier_page_reads(p_page text, p_language text, p_sections smallint[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_page is null or p_page !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_page) > 80
      or p_language is null or p_language !~ '^[a-z]{2}(-[a-z]{2})?$'
      or p_sections is null or cardinality(p_sections) not between 1 and 31
      or exists (select 1 from unnest(p_sections) as part where part is null or part not between 0 and 30) then
    raise exception 'Invalid carrier page reading' using errcode = '22023';
  end if;
  insert into metrics.carrier_page_reads as counted (day, page, language, section, reads)
  select (now() at time zone 'UTC')::date, p_page, p_language, part, 1 from (select distinct unnest(p_sections) as part) as parts
  on conflict (day, page, language, section) do update set reads = counted.reads + 1;
end;
$$;
revoke all on function public.record_carrier_page_reads(text, text, smallint[]) from public, anon, authenticated;
grant execute on function public.record_carrier_page_reads(text, text, smallint[]) to service_role;

insert into public.applied_migrations (name) values ('20261205150000_carrier_page_reads') on conflict do nothing;
notify pgrst, 'reload schema';
