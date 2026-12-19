-- Let an Amazon order keep a gift's Share tracking link. The link a buyer shares with a gift's recipient opens the
-- gift's view (`giftView=1&vt=SHARED_GIFT_TRACKING`), and the scraper keeps it in that form, on the store's `www` host
-- with the parcel's share token, as it keeps the package's own (`vt=SHARED_PACKAGE_TRACKING`). The add and the carrier
-- change refused it after the server's check had taken it, so the add failed. The functions and the tracking URL
-- constraint are extended in place, after 20261217190000_optional_phone_digits_and_steadfast_link last changed them.

do $migration$
declare
  package_view constant text := '''[?]unauthenticated=1&vt=SHARED_PACKAGE_TRACKING&shareToken=''';
  either_view constant text := '''[?]unauthenticated=1&(vt=SHARED_PACKAGE_TRACKING|giftView=1&vt=SHARED_GIFT_TRACKING)&shareToken=''';
  signature text;
  definition text;
  expression text;
begin
  foreach signature in array array[
    'public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)'
  ] loop
    definition := pg_get_functiondef(signature::regprocedure);
    if position('SHARED_GIFT_TRACKING' in definition) <> 0 then
      raise exception 'Gift links already in %', signature;
    end if;
    if (length(definition) - length(replace(definition, package_view, ''))) / length(package_view) <> 1 then
      raise exception 'Amazon link check changed in %', signature;
    end if;
    execute replace(definition, package_view, either_view);
  end loop;

  select pg_get_expr(conbin, conrelid) into expression
  from pg_constraint
  where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check';
  if expression is null then
    raise exception 'Tracking URL constraint missing';
  end if;
  if position('SHARED_GIFT_TRACKING' in expression) <> 0 then
    raise exception 'Gift links already in the tracking URL constraint';
  end if;
  if (length(expression) - length(replace(expression, package_view || '::text', ''))) / length(package_view || '::text') <> 1 then
    raise exception 'Amazon link check changed in the tracking URL constraint';
  end if;
  execute 'alter table public.packages drop constraint packages_tracking_url_check, add constraint packages_tracking_url_check check ('
    || replace(expression, package_view || '::text', either_view || '::text')
    || ') not valid';
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261219213000_amazon_gift_links') on conflict do nothing;
