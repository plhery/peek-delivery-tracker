-- A guest's lookup filed under another carrier by its check loses the postcode, phone digits and tracking link its first
-- carrier was asked with, and keeps the scans they opened. It then looked like a lookup made without them: another one of
-- the number, typed without any, joined it and read those scans. Such a parcel is now marked (`kept_apart`), for good, and
-- no other lookup joins it (private.one_off_kept_apart). So is one that no longer says what kept it apart.
--
-- No server needs to change for it; apply it at any time.
-- The way back: drop trigger packages_keep_apart on public.packages; the marks do nothing without the function's third test.

-- Whether a one-off parcel was asked with what only its link's owner gave, so that no other lookup joins it: the
-- postcode a tracking service asked for (`universal_input`), the delivery postcode their device keeps, at the carrier the
-- parcel was handed to (`handoff_postcode.device`), or details the parcel no longer holds (`kept_apart`).
create or replace function private.one_off_kept_apart(p_carrier_data jsonb)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(p_carrier_data ?| array['universal_input', 'kept_apart']
    or p_carrier_data #>> '{handoff_postcode,device}' = 'true', false);
$$;
revoke all on function private.one_off_kept_apart(jsonb) from public, anon, authenticated;

create function private.keep_opened_lookup_apart()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.one_off_kept_apart(new.carrier_data) and (
    private.one_off_kept_apart(old.carrier_data)
      or old.dpd_postcode is not null and new.dpd_postcode is distinct from old.dpd_postcode
      or old.phone_digits is not null and new.phone_digits is distinct from old.phone_digits
      or old.tracking_url is not null and new.tracking_url is distinct from old.tracking_url
  ) then
    new.carrier_data := coalesce(new.carrier_data, '{}'::jsonb) || '{"kept_apart": true}'::jsonb;
  end if;
  return new;
end;
$$;
revoke all on function private.keep_opened_lookup_apart() from public, anon, authenticated;

-- Named after packages_forget_phone_digits and packages_forget_provider_input, whose work it reads.
create trigger packages_keep_apart
before update on public.packages
for each row
when (old.one_off and old.user_id is null and new.user_id is null)
execute function private.keep_opened_lookup_apart();

insert into public.applied_migrations (name) values ('20261226143000_keep_opened_lookups_apart') on conflict do nothing;
