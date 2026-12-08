-- Accept Pickup Mtaani's tracking link as optional parcel input. The scraper keeps it in one form,
-- https://new.pickupmtaani.com/track-package?package=<code>, whose package code keeps the hyphens
-- and letter case the tracking number loses: the carrier's tracker matches the code as written. The
-- functions are extended in place, after 20261207233000_seven_hours_express_link last extended their
-- tracking URL check, and the tracking URL constraint after that migration last defined it.
-- Database gate: inputs added pickup-mtaani: trackingUrl, validator pickupMtaaniCapabilityUrl, optional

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
    if position('pickupmtaani' in definition) <> 0 then
      raise exception 'Pickup Mtaani link already in %', signature;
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
      %1$s = 'pickup-mtaani'
      and char_length(normalized_url) <= 4096
      and normalized_url ~ '^https://new[.]pickupmtaani[.]com/track-package[?]package=[A-Za-z0-9][A-Za-z0-9-]{3,59}$'
      and upper(replace(substring(normalized_url from '^https://new[.]pickupmtaani[.]com/track-package[?]package=([A-Za-z0-9][A-Za-z0-9-]{3,59})$'), '-', ''))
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
  if position('pickupmtaani' in expression) <> 0 then
    raise exception 'Pickup Mtaani link already in the tracking URL constraint';
  end if;
  execute 'alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check (('
    || expression
    || $constraint$)
      or (
        carrier = 'pickup-mtaani'
        and tracking_url is not null
        and char_length(tracking_url) <= 4096
        and tracking_url ~ '^https://new[.]pickupmtaani[.]com/track-package[?]package=[A-Za-z0-9][A-Za-z0-9-]{3,59}$'
        and upper(replace(substring(tracking_url from '^https://new[.]pickupmtaani[.]com/track-package[?]package=([A-Za-z0-9][A-Za-z0-9-]{3,59})$'), '-', ''))
          = tracking_number
      )) not valid$constraint$;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261208124500_pickup_mtaani_link') on conflict do nothing;
