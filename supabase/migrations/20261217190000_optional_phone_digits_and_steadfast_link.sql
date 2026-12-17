-- Let ID Express, BUFFALO and GHN parcels keep the last four digits of a phone, which their trackers ask
-- before they show the scans, and accept Steadfast's tracking link as optional parcel input. The scraper
-- keeps that link in one form, https://steadfast.com.bd/tl/<code>, whose private code opens the parcel and
-- keeps the letter case the tracking number loses. It goes with the number its code stands for (the code in
-- capitals without its hyphens and underscores) or with a Steadfast tracking code typed beside it; a
-- tracking code in the link's place opens nothing. The phone digits constraint builds on
-- 20261117051000_register_eleven_carriers_and_swiftx_phone_digits, the last that defined it. The functions
-- are extended in place, after 20261209231500_trans_o_flex_link last extended their tracking URL check, and
-- the tracking URL constraint after that migration last defined it.
-- Database gate: inputs added buffalo-ex: phoneDigits, validator phoneLastFour, optional, pattern ^[0-9]{4}$
-- Database gate: inputs added ghn: phoneDigits, validator phoneLastFour, optional, pattern ^[0-9]{4}$
-- Database gate: inputs added idexpress: phoneDigits, validator phoneLastFour, optional, pattern ^[0-9]{4}$
-- Database gate: inputs added steadfast: trackingUrl, validator steadfastCapabilityUrl, optional

alter table public.packages
  drop constraint if exists packages_phone_digits_check,
  add constraint packages_phone_digits_check check (
    phone_digits is null or (
      phone_digits ~ '^[0-9]{4}$'
      and carrier in ('j-and-t-mx', 'j-and-t-cn', 'swiftx', 'idexpress', 'buffalo-ex', 'ghn')
    )
  );

do $migration$
declare
  anchor constant text := 'if normalized_url is not null and not (';
  link constant text := '^https://steadfast[.]com[.]bd/tl/([A-Za-z0-9_-]{20,64})$';
  tracking_code constant text := '^(SFR[0-9]{6}ST[0-9A-F]{9}|[0-9A-F]{8,11})$';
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
    if position('steadfast[.]com' in definition) <> 0 then
      raise exception 'Steadfast link already in %', signature;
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
      %1$s = 'steadfast'
      and char_length(normalized_url) <= 4096
      and normalized_url ~ %3$L
      and upper(substring(normalized_url from %3$L)) !~ %4$L
      and (
        translate(upper(substring(normalized_url from %3$L)), '-_', '') = %2$s
        or %2$s ~ %4$L
      )
    )
    or$branches$, carrier_name, number_name, link, tracking_code));
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Tracking URL constraint missing';
  end if;
  if position('steadfast' in expression) <> 0 then
    raise exception 'Steadfast link already in the tracking URL constraint';
  end if;
  execute 'alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check (('
    || expression
    || format($constraint$)
      or (
        carrier = 'steadfast'
        and tracking_url is not null
        and char_length(tracking_url) <= 4096
        and tracking_url ~ %1$L
        and upper(substring(tracking_url from %1$L)) !~ %2$L
        and (
          translate(upper(substring(tracking_url from %1$L)), '-_', '') = tracking_number
          or tracking_number ~ %2$L
        )
      )) not valid$constraint$, link, tracking_code);
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261217190000_optional_phone_digits_and_steadfast_link') on conflict do nothing;
