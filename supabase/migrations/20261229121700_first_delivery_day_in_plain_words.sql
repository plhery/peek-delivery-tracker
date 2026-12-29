-- "Now arriving Friday" told readers of a change when it was the first day the carrier named, or the same news again
-- after an answer without one: `expected_delivery_changed_at` moves with any difference, from none included, as the rule
-- on a second scan of one round needs it. A second time now keeps when a day already known, or its hours, changed, and
-- the notifications' queues ask it instead. A first day, and one named again, are told in the words of a known day.
--
-- Nothing changes in who is told, nor when. The column starts empty: a day that moved just before this is told in the
-- plain words, which are as true. The queues keep their columns, so it may be applied before or after the server.

-- The queues are locked before the parcels, in the order whoever reads one takes the two: the other way round, a read
-- that comes while this waits for the parcels and this wait for each other.
alter view public.pending_push_notifications set (security_invoker = true);
alter view public.pending_native_push_notifications set (security_invoker = true);
alter view public.pending_parcel_link_alerts set (security_invoker = true);

alter table public.packages add column expected_delivery_moved_at timestamptz;
comment on column public.packages.expected_delivery_moved_at is
  'When an expected day already known, or its hours, last changed, hours first given included: what the notifications call a change.';
comment on column public.packages.expected_delivery_changed_at is
  'When the expected day was last named, changed or withdrawn.';

create or replace function public.mark_expected_delivery_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.expected_delivery is distinct from old.expected_delivery then
    new.expected_delivery_changed_at := now();
    if old.expected_delivery is not null and new.expected_delivery is not null then
      new.expected_delivery_moved_at := now();
    end if;
  end if;
  return new;
end;
$$;

-- The three queues are changed in place: the browsers', the phones' and the parcel links' alerts.
do $migration$
declare
  queue text;
  definition text;
  was constant text := 'expected_delivery_changed_at';
begin
  perform set_config('search_path', '', true);
  foreach queue in array array['pending_push_notifications', 'pending_native_push_notifications', 'pending_parcel_link_alerts'] loop
    definition := regexp_replace(pg_get_viewdef(format('public.%I', queue)::regclass, true), ';\s*$', '');
    if (length(definition) - length(replace(definition, was, ''))) / length(was) <> 2 then
      raise exception 'public.% is not the view this migration changes', queue;
    end if;
    execute format('create or replace view public.%I with (security_invoker = true) as %s', queue,
      replace(definition, was, 'expected_delivery_moved_at'));
  end loop;
end;
$migration$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261229121700_first_delivery_day_in_plain_words') on conflict do nothing;
