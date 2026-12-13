-- A shop wait for every platform whose shop pages the scraper reads, Shopify's order pages among them. A Shopify wait
-- keeps the cookies its first visit was given (`session`), as long as its link: Shopify shows an order's tracking to
-- five browsers at most, and each check asks as the same one. Only the server reads the table.

alter table public.shop_waits
  drop constraint shop_waits_platform_check,
  add constraint shop_waits_platform_check
    check (platform in ('parcellab', 'shopify', 'narvar', 'aftership', 'sendcloud', 'parcelpanel', 'manhattan')),
  add column session text,
  add constraint shop_waits_session_check check (session is null or (link is not null and char_length(session) between 1 and 4096));

comment on column public.shop_waits.session is
  'The cookies the shop''s platform gave the wait''s first visit, so that each check asks as the same browser; goes with the link.';

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261213191000_shop_waits_every_platform') on conflict do nothing;
