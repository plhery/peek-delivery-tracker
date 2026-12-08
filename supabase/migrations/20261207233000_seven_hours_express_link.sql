-- Accept 7 Hours Express's tracking link as optional parcel input. The scraper keeps it in one form,
-- https://api.7hoursexpress.com/tracking/?objectId=<order>, whose order id keeps the letter case the
-- tracking number loses: the carrier's tracker matches the id case-sensitively. The functions are
-- extended in place, after 20261124184500_trusk_max_pakket_links last extended their tracking URL
-- check, and the tracking URL constraint after that migration last defined it.
-- Database gate: inputs added 7hours-express: trackingUrl, validator sevenHoursCapabilityUrl, optional

do $migration$
declare
  anchor constant text := 'if normalized_url is not null and not (';
  signature text;
  definition text;
  carrier_name text;
  number_name text;
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if (length(definition) - length(replace(definition, anchor, ''))) / length(anchor) <> 1 then
      raise exception 'Tracking URL check changed in %', signature;
    end if;
    if position('7hoursexpress' in definition) <> 0 then
      raise exception '7 Hours Express link already in %', signature;
    end if;
    -- create_owned_package names the carrier p_carrier and the number normalized_tracking;
    -- change_owned_package_carrier names them normalized_carrier and tracking_number.
    if signature like 'public.create_owned_package(%' then
      carrier_name := 'p_carrier';
      number_name := 'normalized_tracking';
    else
      carrier_name := 'normalized_carrier';
      number_name := 'tracking_number';
    end if;
    execute replace(definition, anchor, anchor || format($branches$
    (
      %1$s = '7hours-express'
      and char_length(normalized_url) <= 4096
      and normalized_url ~ '^https://api[.]7hoursexpress[.]com/tracking/[?]objectId=[A-Za-z0-9]{6,32}$'
      and upper(substring(normalized_url from '^https://api[.]7hoursexpress[.]com/tracking/[?]objectId=([A-Za-z0-9]{6,32})$'))
        = %2$s
    )
    or$branches$, carrier_name, number_name));
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Tracking URL constraint missing';
  end if;
  if position('7hoursexpress' in expression) <> 0 then
    raise exception '7 Hours Express link already in the tracking URL constraint';
  end if;
  execute 'alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check (('
    || expression
    || $constraint$)
      or (
        carrier = '7hours-express'
        and tracking_url is not null
        and char_length(tracking_url) <= 4096
        and tracking_url ~ '^https://api[.]7hoursexpress[.]com/tracking/[?]objectId=[A-Za-z0-9]{6,32}$'
        and upper(substring(tracking_url from '^https://api[.]7hoursexpress[.]com/tracking/[?]objectId=([A-Za-z0-9]{6,32})$'))
          = tracking_number
      )) not valid$constraint$;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261207233000_seven_hours_express_link') on conflict do nothing;
