-- haoyun-guangzhou is no NextSLS forwarder of the scraper's (NEXTSLS_CARRIERS): it is the same firm
-- as haoyun-international. private.carrier_tracking_number no longer keeps a reference's hyphens
-- under it, so its NextSLS list stays the scraper's. The list's other ids, and its end, which
-- migrations registering a NextSLS forwarder extend, stay as they are.
do $migration$
declare
  entry constant text := '''haoyun-guangzhou'',\s*';
  definition text := pg_get_functiondef('private.carrier_tracking_number(text,text)'::regprocedure);
begin
  if (select count(*) from regexp_matches(definition, entry, 'g')) <> 1 then
    raise exception 'haoyun-guangzhou is not listed once in private.carrier_tracking_number';
  end if;
  execute regexp_replace(definition, entry, '');
end;
$migration$;

revoke all on function private.carrier_tracking_number(text, text) from public, anon, authenticated;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261202006500_nextsls_numbers_without_haoyun_guangzhou') on conflict do nothing;
