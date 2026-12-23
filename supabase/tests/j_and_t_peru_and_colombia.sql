\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000066', 'jt-peru-colombia-test@example.test');
insert into public.packages (user_id, tracking_number, label, carrier, phone_digits)
values ('19000000-0000-0000-0000-000000000066', 'JPE000000000000', 'Phone digits', 'j-and-t-pe', '0472'),
  ('19000000-0000-0000-0000-000000000066', 'JTC000000000000', 'Phone digits', 'j-and-t-co', '0472');
do $$
begin
  if exists (select from unnest(array['public.create_owned_package(text,text,text,text,text)',
    'public.change_owned_package_carrier(uuid,text,text,text)']) as signature
    where position('''j-and-t-pe''' in pg_get_functiondef(signature::regprocedure)) = 0) then
    raise exception 'J&T Express Peru is missing from a carrier list';
  end if;
  update public.packages set phone_digits = '47a2' where tracking_number = 'JPE000000000000';
  raise exception 'Malformed phone digits were stored';
exception when check_violation then null;
end;
$$;
rollback;
