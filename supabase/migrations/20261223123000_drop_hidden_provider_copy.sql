-- After its server.
-- The rows a timeline leaves out as a provider's copies are the server's to tell (src/server/providerCopies.ts). The same
-- rules in SQL served the Live Activities, which are gone, and nothing calls them any more.
drop function if exists public.hidden_provider_copy(uuid);

insert into public.applied_migrations (name) values ('20261223123000_drop_hidden_provider_copy') on conflict do nothing;
