-- packages_carrier_check named every carrier, and Postgres reads the text of a check again at every write of its table:
-- 2 of the 2.5 ms a parcel's write took. The names it holds move into a function, which a connection reads once.
-- The check keeps its name, its error and, in its short list, the end where a registration adds its carrier.
do $migration$
declare
  expression text;
  names text;
begin
  -- First, so that a carrier registered at the same moment is in the check read below.
  lock table public.packages in access exclusive mode;
  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_carrier_check';
  select string_agg(quote_literal(name[1]), ', ' order by position) into names
  from regexp_matches(expression, '''([^'']+)''::text', 'g') with ordinality as found(name, position);
  if expression is distinct from '(carrier = ANY (ARRAY[' || replace(names, ''', ''', '''::text, ''') || '::text]))' then
    raise exception 'Carrier constraint changed';
  end if;

  execute format($function$
create function private.is_known_carrier(p_carrier text)
returns boolean
language plpgsql
immutable
parallel safe
set search_path = ''
as $body$
begin
  return p_carrier = any (array[%s]);
end;
$body$
$function$, names);
  revoke all on function private.is_known_carrier(text) from public, anon, authenticated;
  grant execute on function private.is_known_carrier(text) to service_role;

  alter table public.packages drop constraint packages_carrier_check, add constraint packages_carrier_check
    check (carrier = any (array['unknown'::text, 'intl-post'::text]) or private.is_known_carrier(carrier)) not valid;
end;
$migration$;

insert into public.applied_migrations (name) values ('20261228053100_carriers_known_by_a_function') on conflict do nothing;
