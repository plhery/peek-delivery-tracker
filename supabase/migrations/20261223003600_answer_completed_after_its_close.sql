-- An answer closed before its reader added a note or another reason is open again: the review lists only answers
-- without `reviewed_at`, so the words that came after the close were never read. Its review note stays until the next
-- close. record_parcel_feedback builds on 20261127010000_parcel_feedback_app_build, the last that defined it.
create or replace function public.record_parcel_feedback(p_feedback jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  feedback_id constant uuid := (p_feedback->>'id')::uuid;
  number constant text := p_feedback->>'tracking_number';
  given_reasons constant text[] := array(
    select pg_catalog.jsonb_array_elements_text(coalesce(p_feedback->'reasons', '[]'))
  );
  existing public.parcel_feedback;
  more_said boolean;
begin
  if feedback_id is null or number is null then
    raise exception 'Invalid parcel feedback' using errcode = '22023';
  end if;
  select * into existing from public.parcel_feedback where id = feedback_id for update;
  if found then
    if existing.tracking_number <> number or existing.answer <> p_feedback->>'answer'
        or existing.created_at < pg_catalog.now() - interval '1 hour' then
      return 'closed';
    end if;
    more_said := (existing.reasons, existing.note, existing.carrier_name, existing.tracking_page) is distinct from
      (given_reasons, p_feedback->>'note', p_feedback->>'carrier_name', p_feedback->>'tracking_page');
    update public.parcel_feedback set
      reasons = given_reasons,
      note = p_feedback->>'note',
      carrier_name = p_feedback->>'carrier_name',
      tracking_page = p_feedback->>'tracking_page',
      reviewed_at = case when more_said then null else reviewed_at end,
      outcome = case when more_said then null else outcome end,
      updated_at = pg_catalog.now()
    where id = feedback_id;
    return 'replaced';
  end if;
  if (
    select pg_catalog.count(*) from public.parcel_feedback
    where tracking_number = number and created_at > pg_catalog.now() - interval '1 day'
  ) >= 20 then
    return 'full';
  end if;
  insert into public.parcel_feedback (
    id, tracking_number, carrier, answer, reasons, note, carrier_name, tracking_page, page_said,
    asked, via, app, app_build, locale, server_version, shown
  ) values (
    feedback_id, number, p_feedback->>'carrier', p_feedback->>'answer', given_reasons, p_feedback->>'note',
    p_feedback->>'carrier_name', p_feedback->>'tracking_page', p_feedback->>'page_said', p_feedback->>'asked',
    p_feedback->>'via', p_feedback->>'app', p_feedback->>'app_build', p_feedback->>'locale',
    p_feedback->>'server_version', coalesce(p_feedback->'shown', '{}')
  );
  return 'stored';
end;
$$;

notify pgrst, 'reload schema';

insert into public.applied_migrations (name) values ('20261223003600_answer_completed_after_its_close') on conflict do nothing;
