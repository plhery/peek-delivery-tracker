-- Shop waits for the order pages Shipup, Karla and Track123 run: the scraper reads them, and an order whose shop has not
-- shipped yet waits on its link like the other platforms' do.

alter table public.shop_waits
  drop constraint shop_waits_platform_check,
  add constraint shop_waits_platform_check
    check (platform in ('parcellab', 'shopify', 'narvar', 'aftership', 'sendcloud', 'parcelpanel', 'manhattan', 'shipup', 'karla', 'track123'));

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261214235000_shop_waits_shipup_karla_track123') on conflict do nothing;
