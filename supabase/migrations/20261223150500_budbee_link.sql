-- Let a Budbee parcel keep the link in Budbee's own message, whose code opens its history. The scraper keeps the
-- link's page on either of Budbee's two trackers, with its code (authCode or auth) or, as a shop's link, without one;
-- the page names the parcel's number.
-- Constraints and functions are extended in place.
-- Database gate: inputs added budbee: trackingUrl, validator budbeeCapabilityUrl, optional
-- Database gate: canonicalInputs added budbee link: https://track.budbee.com/sv/9900000000017?authCode=synthetic-link-code
-- Database gate: canonicalInputs added budbee link: https://tracking.budbee.com/9900000000017?auth=synthetic%2Flink%2Bcode%3D
-- Database gate: canonicalInputs added budbee link: https://track.budbee.com/AB12CD34EF56

do $migration$
declare
  url_anchor constant text := 'if normalized_url is not null and not (';
  link constant text := '(?i)^https://track(ing)?[.]budbee[.]com/([a-z]{2}(-[a-z]{2})?/)?[a-z0-9]{8,20}(/(verify|locker-to-locker-(recipient|sender)))?/?'
    || '([?](authCode|auth)=([a-z0-9._*-]|%[0-9a-f]{2})+)?$';
  parcel constant text := '(?i)^https://[a-z.]+/(?:[a-z]{2}(?:-[a-z]{2})?/)?([a-z0-9]{8,20})';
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
    -- create_owned_package names the carrier p_carrier and the number normalized_tracking;
    -- change_owned_package_carrier names them normalized_carrier and tracking_number.
    if signature like 'public.create_owned_package(%' then
      carrier_name := 'p_carrier';
      number_name := 'normalized_tracking';
    else
      carrier_name := 'normalized_carrier';
      number_name := 'tracking_number';
    end if;
    definition := pg_get_functiondef(signature::regprocedure);
    if position('budbee[.]com' in definition) <> 0 then
      raise exception 'Budbee link already in %', signature;
    end if;
    if (length(definition) - length(replace(definition, url_anchor, ''))) / length(url_anchor) <> 1 then
      raise exception 'Tracking URL check changed in %', signature;
    end if;
    execute replace(definition, url_anchor, url_anchor || format($branch$
    (
      %1$s = 'budbee'
      and char_length(normalized_url) <= 4096
      and normalized_url ~ %3$L
      and upper(substring(normalized_url from %4$L)) = %2$s
    )
    or$branch$, carrier_name, number_name, link, parcel));
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Constraint packages_tracking_url_check is missing';
  end if;
  if position('budbee' in expression) <> 0 then
    raise exception 'Budbee already in packages_tracking_url_check';
  end if;
  execute format('alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check ((%1$s) or (%2$s)) not valid',
    expression, format($condition$
      carrier = 'budbee'
      and tracking_url is not null
      and char_length(tracking_url) <= 4096
      and tracking_url ~ %1$L
      and upper(substring(tracking_url from %2$L)) = tracking_number$condition$, link, parcel));
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223150500_budbee_link') on conflict do nothing;
