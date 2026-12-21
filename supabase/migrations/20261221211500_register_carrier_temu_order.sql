-- Registers Temu orders (temu-order), which the server follows on the page Temu's "Share tracking" button
-- shares, until the delivery carrier scans the parcel. The scraper keeps the link in one form,
-- https://share.temu.com/<code>. The parcel keeps its real number, which the link does not hold: the page
-- shows it with its middle masked, and the scraper checks that the two go together.
-- The constraints and the functions are extended in place, the new id before 'intl-post' and the link's check
-- before those the functions already hold.
-- Database gate: carriers added temu-order
-- Database gate: inputs added temu-order: trackingUrl, validator temuShareUrl, required
do $migration$
declare
  list_end constant text := ',(\s+)''intl-post'', ''unknown''';
  constraint_end constant text := ', ''intl-post''::text';
  anchor constant text := 'if normalized_url is not null and not (';
  linkless constant text := 'ARRAY[''dachser''::text, ''amazon-order''::text]';
  link constant text := '^https://share[.]temu[.]com/[A-Za-z0-9]{6,24}$';
  signature text;
  definition text;
  carrier_name text;
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if (select count(*) from regexp_matches(definition, list_end, 'g')) <> 1 then
      raise exception 'Carrier list changed in %', signature;
    end if;
    if (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 then
      raise exception 'Tracking URL check changed in %', signature;
    end if;
    if position('temu-order' in definition) <> 0 then
      raise exception 'Carrier temu-order already in %', signature;
    end if;
    -- create_owned_package names the carrier p_carrier; change_owned_package_carrier names it normalized_carrier.
    carrier_name := case when signature like 'public.create_owned_package(%' then 'p_carrier' else 'normalized_carrier' end;
    definition := regexp_replace(definition, list_end, ',\1''temu-order'',\1''intl-post'', ''unknown''');
    execute replace(definition, anchor, format($check$if %1$s = 'temu-order' and normalized_url is null then
    raise exception 'Temu orders require the link of Temu''s Share tracking button' using errcode = '22023';
  end if;
  $check$, carrier_name) || anchor || format($branch$
    (
      %1$s = 'temu-order'
      and normalized_url ~ %2$L
    )
    or$branch$, carrier_name, link));
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_carrier_check';
  if expression is null or (select count(*) from regexp_matches(expression, constraint_end, 'g')) <> 1 then
    raise exception 'Carrier constraint changed';
  end if;
  if position('''temu-order''' in expression) <> 0 then
    raise exception 'Carrier temu-order already in the constraint';
  end if;
  execute 'alter table public.packages drop constraint packages_carrier_check, add constraint packages_carrier_check check ('
    || replace(expression, constraint_end, ', ''temu-order''::text' || constraint_end)
    || ') not valid';

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null or (length(expression) - length(replace(expression, linkless, ''))) / length(linkless) <> 1 then
    raise exception 'Tracking URL constraint changed';
  end if;
  if position('temu' in expression) <> 0 then
    raise exception 'Temu link already in the tracking URL constraint';
  end if;
  execute 'alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check (('
    || replace(expression, linkless, 'ARRAY[''dachser''::text, ''amazon-order''::text, ''temu-order''::text]')
    || format($constraint$)
      or (carrier = 'temu-order' and tracking_url is not null and tracking_url ~ %L)) not valid$constraint$, link);
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261221211500_register_carrier_temu_order') on conflict do nothing;
