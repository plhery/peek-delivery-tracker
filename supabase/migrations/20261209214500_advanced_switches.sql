-- Advanced switches: tweaks in Settings > Preferences > Advanced (docs/ADVANCED.md). Each is off until an
-- account switches it on, which keeps a row here; switching it off deletes the row, so retiring a switch
-- nobody keeps is a delete of its name. The server takes only the names shared/advanced-switches.json
-- declares. Apply this before deploying the server that reads it; the server before it reads nothing here.

create table public.advanced_switches (
  user_id uuid not null references auth.users (id) on delete cascade,
  switch text not null check (switch ~ '^[a-z][a-zA-Z0-9]{1,39}$'),
  switched_on_at timestamptz not null default now(),
  primary key (user_id, switch)
);
alter table public.advanced_switches enable row level security;
create policy "select own advanced switches" on public.advanced_switches
  for select to authenticated
  using (user_id = auth.uid());
revoke all on public.advanced_switches from public, anon, authenticated;
grant select on public.advanced_switches to authenticated;
grant all on public.advanced_switches to service_role;
comment on table public.advanced_switches is
  'The advanced switches an account has on (Settings > Preferences > Advanced), one row each; off is no row.';

-- Switches one of the account's advanced switches on or off. Answers the names it has on.
create function public.set_owned_advanced_switch(p_switch text, p_on boolean)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to change a switch' using errcode = '42501';
  end if;
  if p_on is null or p_switch is null or p_switch !~ '^[a-z][a-zA-Z0-9]{1,39}$' then
    raise exception 'Invalid switch' using errcode = '22023';
  end if;
  if p_on then
    if (select count(*) from public.advanced_switches where user_id = auth.uid() and switch <> p_switch) >= 32 then
      raise exception 'Too many switches on' using errcode = '22023';
    end if;
    insert into public.advanced_switches (user_id, switch) values (auth.uid(), p_switch) on conflict do nothing;
  else
    delete from public.advanced_switches where user_id = auth.uid() and switch = p_switch;
  end if;
  return array(select chosen.switch from public.advanced_switches chosen where chosen.user_id = auth.uid() order by 1);
end;
$$;
revoke all on function public.set_owned_advanced_switch(text, boolean) from public, anon;
grant execute on function public.set_owned_advanced_switch(text, boolean) to authenticated;

-- How many accounts have each switch on, for the "Advanced switches on" panel: empty until the first one.
create view metrics.advanced_switches as
select switch, count(*)::integer as accounts, min(switched_on_at) as first_on
from public.advanced_switches
group by switch;
comment on view metrics.advanced_switches is
  'Accounts with each advanced switch on, and when the first switched it on.';
grant select on metrics.advanced_switches to metrics_reader;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261209214500_advanced_switches') on conflict do nothing;
