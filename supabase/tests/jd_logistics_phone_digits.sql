\set ON_ERROR_STOP on
begin;
insert into auth.users (id, email) values ('19000000-0000-0000-0000-000000000064', 'jd-digits-test@example.test');
insert into public.packages (user_id, tracking_number, label, carrier, phone_digits)
values ('19000000-0000-0000-0000-000000000064', 'JDX000000000000', 'Phone digits', 'jd-logistics', '0472');
do $$
begin
  update public.packages set phone_digits = '47a2' where tracking_number = 'JDX000000000000';
  raise exception 'Malformed phone digits were stored';
exception when check_violation then null;
end;
$$;
rollback;
