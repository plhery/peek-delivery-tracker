-- The table the dashboards read in Umami's database to leave out the visits that are mostly scripts.
-- Run it there once, as the owner of the database, before you import them; name the role your Grafana
-- data source connects as. Empty, every visit counts. To leave some out, put their sessions in it, as
-- from a rule on what `public.session` keeps: browser, system, screen, language and country.
begin;
create schema if not exists ops_metrics;
create table if not exists ops_metrics.mostly_scripts (
  session_id uuid        primary key,
  website_id uuid        not null,
  started_at timestamptz not null,
  reason     text        not null
);
grant usage on schema ops_metrics to grafana_reader;
grant select on ops_metrics.mostly_scripts to grafana_reader;
commit;
