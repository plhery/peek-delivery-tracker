-- How each parcel came into its account (`added_by`), and for one an assistant added, which assistant
-- (`added_by_assistant`), so the parcels added each week can be counted by source (metrics.parcels_added_weeks):
--
-- - hand: typed or pasted in Add, or a shop's tracking link pasted in Add;
-- - scan: read by an app's camera (the app says so: CreatePackageRequest.addedBy);
-- - email: forwarded to the account's address;
-- - assistant: added by a connected assistant, named in added_by_assistant by its kind (claude, chatgpt, google,
--   le_chat, home_assistant, local for an app on the user's computer, personal for a personal token, other), never
--   by the grant or the account;
-- - link: kept from a link someone shared;
-- - lookup: kept from a lookup the device made without an account, at sign-in.
--
-- The server sets them just after it adds a parcel. Parcels added before stay null: nothing is guessed. A parcel the
-- account kept from a shop's tracking link the shop had not shipped yet takes its wait's.
--
-- assistant_token also returns the grant's redirect host, which the server reads the assistant's kind from.
--
-- Apply this before deploying the server that uses it. The server before it keeps working: it reads no new column,
-- and the token's extra key is ignored.

alter table public.packages
  add column added_by text,
  add column added_by_assistant text,
  add constraint packages_added_by_check check (added_by in ('hand', 'scan', 'email', 'assistant', 'link', 'lookup')),
  -- An assistant's always names its kind, and no other does.
  add constraint packages_added_by_assistant_check check (
    coalesce(added_by = 'assistant', false) = (added_by_assistant is not null)
    and (added_by_assistant is null or added_by_assistant ~ '^[a-z_]{1,32}$')
  );

comment on column public.packages.added_by is
  'How the parcel came into its account: hand, scan, email, assistant, link (shared) or lookup (kept at sign-in); null before 20261206050000_parcel_added_by.';
comment on column public.packages.added_by_assistant is
  'For a parcel an assistant added, the assistant''s kind (claude, chatgpt, google, le_chat, home_assistant, local, personal, other).';

alter table public.shop_waits
  add column added_by text,
  add column added_by_assistant text,
  add constraint shop_waits_added_by_check check (added_by in ('hand', 'scan', 'email', 'assistant', 'link', 'lookup')),
  -- An assistant's always names its kind, and no other does.
  add constraint shop_waits_added_by_assistant_check check (
    coalesce(added_by = 'assistant', false) = (added_by_assistant is not null)
    and (added_by_assistant is null or added_by_assistant ~ '^[a-z_]{1,32}$')
  );

comment on column public.shop_waits.added_by is
  'How the shop''s link came in, as packages.added_by says: the parcels it leads to are added so.';

create or replace function public.assistant_token(p_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  presented private.assistant_tokens;
  granted private.assistant_grants;
begin
  select * into presented from private.assistant_tokens held
  where held.hash = p_hash and held.kind in ('access', 'personal') and (held.expires_at is null or held.expires_at > now());
  if not found then return null; end if;
  select * into granted from private.assistant_grants owned where owned.id = presented.grant_id;
  if granted.last_used_at is null or granted.last_used_at < now() - interval '1 minute' then
    update private.assistant_grants owned set last_used_at = now() where owned.id = granted.id;
  end if;
  return jsonb_build_object('user_id', granted.user_id, 'grant_id', granted.id, 'kind', presented.kind,
    'client_id', granted.client_id, 'scopes', to_jsonb(presented.scopes), 'expires_at', presented.expires_at,
    'redirect_host', granted.redirect_host);
end;
$$;
revoke all on function public.assistant_token(text) from public, anon, authenticated;
grant execute on function public.assistant_token(text) to service_role;

-- Parcels added to accounts each week (UTC), by how they came in, from the first parcel that says so. A parcel kept
-- from a lookup counts in the week of the lookup; parcels deleted since are not counted.
create view metrics.parcels_added_weeks as
select date_trunc('week', package.created_at at time zone 'UTC')::date as week,
  coalesce(package.added_by, 'unknown') as added_by,
  package.added_by_assistant as assistant,
  count(*)::integer as parcels
from public.packages as package
where package.user_id is not null
  and package.created_at >= (select min(labelled.created_at) from public.packages as labelled where labelled.added_by is not null)
group by 1, 2, 3;

comment on view metrics.parcels_added_weeks is
  'Parcels added to accounts by UTC week and how they came in (packages.added_by, unknown when the server did not say), with the assistant for an assistant''s.';

grant select on metrics.parcels_added_weeks to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261206050000_parcel_added_by') on conflict do nothing;
