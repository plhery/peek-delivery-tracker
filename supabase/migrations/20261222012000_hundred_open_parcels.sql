-- An account follows up to 100 open parcels and orders, not 50; the 500 in all, archived ones included, stay.
-- Each function that holds the limit is changed in place, so what other migrations gave it stays.
do $migration$
declare
  signature text;
  definition text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.create_account_package(uuid,text,text,text,text,text)',
    'public.create_account_order(uuid,text,text)',
    'public.keep_account_order(uuid,text,text,text,date,text,boolean,text)',
    'public.claim_parcel_link(text,text,text,text,boolean,boolean)',
    'public.set_owned_package_archived(uuid,boolean)',
    'public.set_account_order_archived(uuid,uuid,boolean)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if (select count(*) from regexp_matches(definition, '>= 50\M', 'g')) <> 1 then
      raise exception 'Parcel limit changed in %', signature;
    end if;
    execute regexp_replace(definition, '>= 50\M', '>= 100');
  end loop;
end;
$migration$;

insert into public.applied_migrations (name) values ('20261222012000_hundred_open_parcels') on conflict do nothing;
