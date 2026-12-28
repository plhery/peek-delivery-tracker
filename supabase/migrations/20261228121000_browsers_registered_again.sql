-- A browser registered again while its notifications were on, as when a reader turns them on after a send failed, keeps
-- the date it subscribed on, and with it the scans that wait for it, as a phone's row does
-- (preserve_native_push_subscription_epoch). One that was off, or passes to another account, starts from now.
create function public.preserve_push_subscription_epoch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.user_id = old.user_id and old.disabled_at is null then
    new.subscribed_at := old.subscribed_at;
  else
    new.subscribed_at := now();
  end if;
  return new;
end;
$$;

revoke all on function public.preserve_push_subscription_epoch() from public, anon, authenticated;

create trigger push_subscriptions_preserve_subscription_epoch
before update of user_id, subscribed_at, disabled_at on public.push_subscriptions
for each row execute function public.preserve_push_subscription_epoch();

comment on function public.preserve_push_subscription_epoch() is
  'Keeps the scans waiting for a browser when it registers again while its notifications are on.';

insert into public.applied_migrations (name) values ('20261228121000_browsers_registered_again') on conflict do nothing;
