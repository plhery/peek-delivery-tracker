-- After its server.
-- The server opens an address with open_inbound_mailbox(uuid, text, boolean) and keeps an order with
-- keep_account_order: nothing calls the functions these replaced any more.
drop function if exists public.open_inbound_mailbox(uuid, text);
drop function if exists public.create_account_order(uuid, text, text);

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261228010700_drop_replaced_order_and_mailbox_functions') on conflict do nothing;
