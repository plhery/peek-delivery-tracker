-- Keeping a parcel someone shared leaves its tracking link behind: the link is the owner's. A carrier that cannot be
-- filed without one then refused the copy (`packages_tracking_url_check`), as `claim_parcel_link` knew only Dachser.
-- An Amazon order now keeps its link: its number is the link's share token, so whoever is shown the number has the
-- link. A Temu order's link is not in its number, so the copy is filed without a carrier, as Dachser's is, and
-- followed by its number.
-- The function is changed in place; 20261128114500_claim_parcel_quiet is the last that defined it.

do $migration$
declare
  signature constant text := 'public.claim_parcel_link(text,text,text,text,boolean,boolean)';
  definition text := pg_get_functiondef(signature::regprocedure);
  carrier_before constant text := '    -- Dachser cannot be filed without its private link.
    case when not key_holder and source.carrier = ''dachser'' then ''unknown'' else source.carrier end,
    case when key_holder then source.tracking_url end,
';
  carrier_after constant text := '    -- Dachser and Temu orders cannot be filed without their private link.
    case when not key_holder and source.carrier in (''dachser'', ''temu-order'') then ''unknown'' else source.carrier end,
    -- An Amazon order''s number is its link''s share token: the link says no more.
    case when key_holder or source.carrier = ''amazon-order'' then source.tracking_url end,
';
begin
  if (length(definition) - length(replace(definition, carrier_before, ''))) / length(carrier_before) <> 1 then
    raise exception 'The copy of a shared parcel changed in %', signature;
  end if;
  execute replace(definition, carrier_before, carrier_after);
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261222020500_keep_a_shared_amazon_order') on conflict do nothing;
