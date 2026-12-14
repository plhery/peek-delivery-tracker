-- The delivery postcode an account saves in Settings ("Delivery postcode"), with the country it is from. Peek gives it
-- to the account's parcels whose carrier shows more with a postcode or asks for one, before the postcodes its earlier
-- parcels were given (src/server/accountPostcode.ts). A postcode is kept as the server writes it: capitals, single
-- spaces or dashes, a digit somewhere, and an ISO country code.
alter table public.notification_preferences
  add column delivery_postcode text,
  add column delivery_postcode_country text,
  add constraint notification_preferences_delivery_postcode_check check (
    (delivery_postcode is null and delivery_postcode_country is null)
    or (
      char_length(delivery_postcode) between 3 and 12
      and delivery_postcode ~ '^[A-Z0-9]+([ -][A-Z0-9]+)*$'
      and delivery_postcode ~ '[0-9]'
      and delivery_postcode_country ~ '^[A-Z]{2}$'
    )
  );
comment on column public.notification_preferences.delivery_postcode is
  'The delivery postcode the account saved in Settings, given to its parcels that show more with one or ask for one.';
comment on column public.notification_preferences.delivery_postcode_country is
  'The ISO 3166-1 country of delivery_postcode.';
grant select (delivery_postcode, delivery_postcode_country) on public.notification_preferences to authenticated;

-- Saves the account's delivery postcode, or clears it with two nulls; the other preferences stay as they are.
create function public.set_owned_delivery_postcode(p_postcode text, p_country text)
returns public.notification_preferences
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved public.notification_preferences;
begin
  if auth.uid() is null then
    raise exception 'Sign in to save a delivery postcode' using errcode = '42501';
  end if;
  if (p_postcode is null) <> (p_country is null) then
    raise exception 'Save the postcode with its country' using errcode = '22023';
  end if;
  insert into public.notification_preferences (user_id, timezone_chosen) values (auth.uid(), false) on conflict do nothing;
  update public.notification_preferences
  set delivery_postcode = p_postcode, delivery_postcode_country = p_country, updated_at = now()
  where user_id = auth.uid()
  returning * into strict saved;
  return saved;
end;
$$;
revoke all on function public.set_owned_delivery_postcode(text, text) from public, anon;
grant execute on function public.set_owned_delivery_postcode(text, text) to authenticated;

-- How many accounts saved a delivery postcode, for the usage dashboard.
create view metrics.delivery_postcodes as
select count(*) filter (where delivery_postcode is not null)::integer as accounts
from public.notification_preferences;
comment on view metrics.delivery_postcodes is 'Accounts with a delivery postcode saved in Settings.';
grant select on metrics.delivery_postcodes to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261214180000_delivery_postcode') on conflict do nothing;
