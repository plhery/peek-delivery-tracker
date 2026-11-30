-- The delivery partners a scraper release checked a parcel for: a parcel whose last answer a release hands over to a
-- partner it never asked is checked once for it, however long ago anyone waited for it (newDeliveryPartner in
-- src/server/redetection.ts). A row says that check was queued; the parcel's deletion takes its rows.

create table public.handoff_rechecks (
  package_id uuid not null references public.packages (id) on delete cascade,
  carrier text not null check (char_length(carrier) between 1 and 80),
  queued_at timestamptz not null default now(),
  primary key (package_id, carrier)
);
alter table public.handoff_rechecks enable row level security;
revoke all on public.handoff_rechecks from public, anon, authenticated;
grant all on public.handoff_rechecks to service_role;
comment on table public.handoff_rechecks is
  'The delivery partners a release checked each parcel for, once each (src/server/redetection.ts).';

insert into public.applied_migrations (name) values ('20261130030500_handoff_rechecks') on conflict do nothing;
notify pgrst, 'reload schema';
