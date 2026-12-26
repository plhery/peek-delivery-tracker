-- What a lookup's own carrier answered in the parcel's first check, kept while that check still asks others: the
-- lookup's page shows it meanwhile (src/server/earlyAnswer.ts). It is no part of the parcel: the check's end stores the
-- parcel as if there had been none and deletes this row, and no list, alert, email or export reads the table.
--
-- Before its server. The way back: SHOWS_EARLY_ANSWER off in the server, then drop the two functions and the table.

create table public.package_early_answers (
  package_id uuid primary key references public.packages (id) on delete cascade,
  tracking_generation uuid not null,
  answer jsonb not null check (jsonb_typeof(answer) = 'object'),
  kept_at timestamptz not null default now(),
  shown_at timestamptz
);
alter table public.package_early_answers enable row level security;
revoke all on public.package_early_answers from public, anon, authenticated;
grant all on public.package_early_answers to service_role;
comment on table public.package_early_answers is
  'What a lookup''s carrier answered while the parcel''s first check asks others, for its page alone (src/server/earlyAnswer.ts).';

-- Keeps the answer while the parcel is a lookup without an account in that first check, with no scan stored:
-- Peek's own "Tracking added" is none. One a stopped check left behind goes after an hour.
create function public.keep_early_answer(p_package_id uuid, p_tracking_generation uuid, p_answer jsonb)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  delete from public.package_early_answers where kept_at < now() - interval '1 hour';
  insert into public.package_early_answers (package_id, tracking_generation, answer)
  select package.id, package.tracking_generation, p_answer
  from public.packages as package
  where package.id = p_package_id and package.tracking_generation = p_tracking_generation
    and package.one_off and package.user_id is null and package.current_stage = 'pending'
    and package.sync_status = 'syncing' and package.last_synced_at is null
    and not exists (select 1 from public.tracking_events as event
      where event.package_id = package.id and event.provider_event_id not like 'app:%')
  on conflict (package_id) do update set tracking_generation = excluded.tracking_generation, answer = excluded.answer,
    kept_at = excluded.kept_at, shown_at = null;
  return found;
end;
$$;
revoke all on function public.keep_early_answer(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.keep_early_answer(uuid, uuid, jsonb) to service_role;

-- The answer kept for a parcel still in that check, and marks it shown for a page in sight.
create function public.read_early_answer(p_package_id uuid, p_shown boolean)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  early public.package_early_answers;
begin
  select kept.* into early
  from public.package_early_answers as kept
  join public.packages as package on package.id = kept.package_id and package.tracking_generation = kept.tracking_generation
  where kept.package_id = p_package_id and package.user_id is null
    and package.sync_status = 'syncing' and package.last_synced_at is null;
  if not found then return null; end if;
  if p_shown and early.shown_at is null then
    update public.package_early_answers set shown_at = now() where package_id = p_package_id and shown_at is null;
  end if;
  return early.answer;
end;
$$;
revoke all on function public.read_early_answer(uuid, boolean) from public, anon, authenticated;
grant execute on function public.read_early_answer(uuid, boolean) to service_role;

insert into public.applied_migrations (name) values ('20261226160500_early_answers') on conflict do nothing;
notify pgrst, 'reload schema';
