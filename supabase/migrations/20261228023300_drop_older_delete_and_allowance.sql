-- After its server.
-- The server deletes a parcel with delete_owned_package, archived or not, and claims an account's lookup together with
-- the hourly allowance all accounts share: nothing calls the functions these replaced any more.
drop function if exists public.delete_owned_archived_package(uuid);
drop function if exists public.claim_account_tracking(uuid, text, integer);

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261228023300_drop_older_delete_and_allowance') on conflict do nothing;
