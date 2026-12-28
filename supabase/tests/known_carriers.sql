\set ON_ERROR_STOP on
begin;

-- What the table says of a parcel written with this carrier by the server itself: 'kept', or the check that refused it.
create function pg_temp.written(p_carrier text) returns text language plpgsql as $$
declare
  parcel uuid;
  refused text;
  said text;
begin
  insert into public.packages (tracking_number, carrier, one_off) values ('EXAMPLE' || (random() * 1e9)::bigint, 'dhl', true)
  returning id into parcel;
  update public.packages set carrier = p_carrier where id = parcel;
  insert into public.packages (tracking_number, carrier, one_off) values ('EXAMPLE' || (random() * 1e9)::bigint, p_carrier, true);
  return 'kept';
exception when check_violation then
  get stacked diagnostics refused = constraint_name, said = message_text;
  return refused || ': ' || said;
end;
$$;

-- The carriers a function's own list names, up to 'unknown', the last.
create function pg_temp.listed(p_function regprocedure) returns text[] language sql as $$
  select array_agg(name[1] order by name[1])
  from pg_proc, regexp_matches(substring(prosrc from '(?:not in \(|array\[)([^)\]]*''unknown'')'), '''([^'']+)''', 'g') as name
  where oid = p_function;
$$;

grant execute on function pg_temp.written(text) to service_role;
set local role service_role;
do $$
declare
  refusal constant text := 'packages_carrier_check: new row for relation "packages" violates check constraint "packages_carrier_check"';
  carrier text;
begin
  foreach carrier in array array['dhl', 'swiss-post', 'shippit', 'intl-post', 'unknown'] loop
    if pg_temp.written(carrier) <> 'kept' then raise exception 'Refused %: %', carrier, pg_temp.written(carrier); end if;
  end loop;
  foreach carrier in array array['example-post', 'DHL', 'dhl ', ''] loop
    if pg_temp.written(carrier) <> refusal then raise exception 'The carrier "%" was not refused as before: %', carrier, pg_temp.written(carrier); end if;
  end loop;
end;
$$;
reset role;

-- A carrier is registered in the form every registration has: its id goes before 'intl-post' in the two functions and in the check.
do $$
declare
  signature text;
  expression text;
begin
  if pg_temp.listed('public.create_owned_package(text,text,text,text,text)') is distinct from pg_temp.listed('public.change_owned_package_carrier(uuid,text,text,text)') then
    raise exception 'A parcel can be added under a carrier it cannot be changed to, or the reverse';
  end if;
  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_carrier_check';
  if (select array_agg(distinct carrier order by carrier) from (
      select unnest(pg_temp.listed('private.is_known_carrier(text)')) as carrier
      union all select name[1] from regexp_matches(expression, '''([^'']+)''::text', 'g') as name
    ) as kept) is distinct from pg_temp.listed('public.create_owned_package(text,text,text,text,text)') then
    raise exception 'A parcel can be added under a carrier the table refuses, or the table takes one nobody can add';
  end if;

  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    if (select count(*) from regexp_matches(pg_get_functiondef(signature::regprocedure), ',(\s+)''intl-post'', ''unknown''', 'g')) <> 1 then
      raise exception 'Carrier list changed in %', signature;
    end if;
    execute regexp_replace(pg_get_functiondef(signature::regprocedure), ',(\s+)''intl-post'', ''unknown''', ',\1''example-post'',\1''intl-post'', ''unknown''');
  end loop;
  if (select count(*) from regexp_matches(expression, ', ''intl-post''::text', 'g')) <> 1 then
    raise exception 'Carrier constraint changed';
  end if;
  execute 'alter table public.packages drop constraint packages_carrier_check, add constraint packages_carrier_check check ('
    || replace(expression, ', ''intl-post''::text', ', ''example-post''::text, ''intl-post''::text') || ') not valid';
end;
$$;

set local role service_role;
do $$
begin
  if pg_temp.written('example-post') <> 'kept' or pg_temp.written('dhl') <> 'kept' or pg_temp.written('other-post') = 'kept' then
    raise exception 'A registration does not open the table to its carrier alone';
  end if;
end;
$$;
rollback;
