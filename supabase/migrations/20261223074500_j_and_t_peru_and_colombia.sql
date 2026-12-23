-- Registers J&T Express Peru (j-and-t-pe), and lets its parcels and J&T Express Colombia's keep the last four digits of
-- a phone, which their trackers ask before they show the scans.
-- The carrier constraint and the functions are extended in place, the new id before 'intl-post' whatever carrier a
-- migration last added. The phone digits constraint builds on 20261222203000_jd_logistics_phone_digits, the last that
-- defined it. JD Logistics now asks the digits for the number of one package of a waybill too: the constraint takes them
-- for any of its numbers, so nothing changes for it here.
-- Database gate: carriers added j-and-t-pe
-- Database gate: inputs added j-and-t-pe: phoneDigits, validator phoneLastFour, optional, pattern ^[0-9]{4}$
-- Database gate: inputs added j-and-t-co: phoneDigits, validator phoneLastFour, optional, pattern ^[0-9]{4}$
-- Database gate: canonicalInputs added j-and-t-co phone: 1234
-- Database gate: inputs added jd-logistics: phoneDigits, validator phoneLastFour, optional, for numbers matching ^JD(?:\d{13}|(?:[A-VX-Z]\d{12}|[A-Z]{2}\d{11})(?:[1-9]{2}\d?)?)$, pattern ^[0-9]{4}$
-- Database gate: inputs removed jd-logistics: phoneDigits, validator phoneLastFour, optional, for numbers matching ^JD(?:\d{13}|[A-VX-Z]\d{12}|[A-Z]{2}\d{11})$, pattern ^[0-9]{4}$
do $migration$
declare
  ids constant text[] := array['j-and-t-pe'];
  list_end constant text := ',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := ', ''intl-post''::text';
  extended text := ',\1';
  constraint_extended text := ', ';
  signature text;
  definition text;
  expression text;
  carrier text;
begin
  foreach carrier in array ids loop
    extended := extended || quote_literal(carrier) || ',\1';
    constraint_extended := constraint_extended || quote_literal(carrier) || '::text, ';
  end loop;
  extended := extended || '''intl-post'', ''unknown''';
  constraint_extended := constraint_extended || '''intl-post''::text';

  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if (select count(*) from regexp_matches(definition, list_end, 'g')) <> 1 then
      raise exception 'Carrier list changed in %', signature;
    end if;
    foreach carrier in array ids loop
      if position(quote_literal(carrier) in definition) <> 0 then
        raise exception 'Carrier % already in %', carrier, signature;
      end if;
    end loop;
    execute regexp_replace(definition, list_end, extended);
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_carrier_check';
  if expression is null or (select count(*) from regexp_matches(expression, constraint_end, 'g')) <> 1 then
    raise exception 'Carrier constraint changed';
  end if;
  foreach carrier in array ids loop
    if position(quote_literal(carrier) || '::text' in expression) <> 0 then
      raise exception 'Carrier % already in the constraint', carrier;
    end if;
  end loop;
  execute 'alter table public.packages drop constraint packages_carrier_check, add constraint packages_carrier_check check ('
    || replace(expression, constraint_end, constraint_extended)
    || ') not valid';
end;
$migration$;

alter table public.packages
  drop constraint if exists packages_phone_digits_check,
  add constraint packages_phone_digits_check check (
    phone_digits is null or (
      phone_digits ~ '^[0-9]{4}$'
      and carrier in ('j-and-t-mx', 'j-and-t-cn', 'swiftx', 'idexpress', 'buffalo-ex', 'ghn', 'j-and-t-eg', 'jd-logistics',
        'j-and-t-pe', 'j-and-t-co')
    )
  );

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223074500_j_and_t_peru_and_colombia') on conflict do nothing;
