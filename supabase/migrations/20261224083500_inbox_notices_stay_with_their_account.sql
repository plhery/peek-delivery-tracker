-- A phone's row that passes to another account leaves behind the notices waiting in its inbox: they are the earlier
-- account's. A link's notices name no device and stay, as they are the phone's own.
create or replace function public.preserve_native_push_subscription_epoch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id is distinct from old.user_id then
    delete from public.push_inbox where device_id = old.id;
  end if;
  if new.user_id = old.user_id and old.disabled_at is null then
    new.subscribed_at := old.subscribed_at;
  else
    new.subscribed_at := now();
  end if;
  return new;
end;
$$;

comment on function public.preserve_native_push_subscription_epoch() is
  'Keeps routine token refreshes from advancing the durable delivery cursor, and an account''s waiting notices from the account a phone passes to.';

insert into public.applied_migrations (name) values ('20261224083500_inbox_notices_stay_with_their_account') on conflict do nothing;
