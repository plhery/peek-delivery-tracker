\set ON_ERROR_STOP on
begin;
-- Whoever keeps a shared parcel does not get its owner's tracking link, and some carriers cannot be filed without one:
-- the copy keeps an Amazon order's, which its number holds, and is filed without a carrier for the others. Dachser
-- needs none for an SSCC, so that copy stays with it.
insert into auth.users (id, email) values
  ('19000000-0000-0000-0000-000000000071', 'link-only-sharer@example.test'),
  ('19000000-0000-0000-0000-000000000072', 'link-only-keeper@example.test');

-- Each carrier the table refuses without a link needs a rule in claim_parcel_link and a case below.
do $$
declare
  linkless text := (
    select substring(pg_get_constraintdef(oid) from 'tracking_url IS NULL\) AND \(carrier <> ALL \(ARRAY\[([^]]*)\]')
    from pg_constraint where conrelid = 'public.packages'::regclass and conname = 'packages_tracking_url_check'
  );
begin
  if linkless is distinct from '''dachser''::text, ''amazon-order''::text, ''temu-order''::text' then
    raise exception 'The carriers that need their link changed, and claim_parcel_link with them? %', linkless;
  end if;
end;
$$;

set local role authenticated;
do $$
declare
  -- Made-up links and share tokens.
  amazon constant text := 'https://www.amazon.co.uk/progress-tracker/package/share/?unauthenticated=1&vt=SHARED_PACKAGE_TRACKING&shareToken=2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e'; -- gitleaks:allow: made-up share token, used only in this test
  fixtures constant jsonb := jsonb_build_array(
    jsonb_build_object('carrier', 'amazon-order', 'number', '2B3C4D5E6F7A4B8C9D0E1F2A3B4C5D6E', 'kept', 'amazon-order', 'url', amazon),
    jsonb_build_object('carrier', 'temu-order', 'number', 'TESTTEMU00000071', 'kept', 'unknown', 'url', 'https://share.temu.com/AbCdEfGhIjK'),
    jsonb_build_object('carrier', 'dachser', 'number', 'TESTDACHSER0071', 'kept', 'unknown',
      'url', 'https://customeriberia.dachser.com/customerarea/utilidades/seguimiento-publico/detalle?numeroUnico=TESTDACHSER0071&hash=synthetic'),
    jsonb_build_object('carrier', 'dachser', 'number', '00999999900000000712', 'kept', 'dachser', 'url', null),
    jsonb_build_object('carrier', 'dachser', 'number', '999999900000000729', 'kept', 'dachser', 'url', null));
  fixture jsonb;
  shared public.packages;
  link_id text;
  answer jsonb;
  copy public.packages;
begin
  for fixture in select value from jsonb_array_elements(fixtures) loop
    perform set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000071', true);
    shared := test_support.add_parcel(fixture->>'number', 'Shared fixture', fixture->>'carrier', fixture->>'url');
    link_id := public.share_owned_package(shared.id, true)->>'id';

    perform set_config('request.jwt.claim.sub', '19000000-0000-0000-0000-000000000072', true);
    answer := public.claim_parcel_link(link_id);
    if answer->>'outcome' <> 'kept' then
      raise exception 'A shared % parcel was not kept: %', fixture->>'carrier', answer;
    end if;
    select * into copy from public.packages where id = (answer->>'package_id')::uuid;
    if copy.carrier <> fixture->>'kept' or copy.tracking_number <> shared.tracking_number
        or copy.tracking_url is distinct from (case when fixture->>'kept' = 'amazon-order' then shared.tracking_url end) then
      raise exception 'A shared % parcel was kept as %, link %', fixture->>'carrier', copy.carrier, copy.tracking_url;
    end if;
  end loop;
end;
$$;
rollback;
