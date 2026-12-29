-- Shop waits for the order pages Seven Senders runs: the scraper reads them, and an order whose shop has not shipped yet
-- waits on its link like the other platforms' do.

alter table public.shop_waits
  drop constraint shop_waits_platform_check,
  add constraint shop_waits_platform_check
    check (platform in ('parcellab', 'shopify', 'narvar', 'aftership', 'sendcloud', 'parcelpanel', 'manhattan', 'shipup', 'karla', 'track123', 'sevensenders'));

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261229074500_shop_waits_seven_senders') on conflict do nothing;
