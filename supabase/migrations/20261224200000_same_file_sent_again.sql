-- A photo or PDF whose upload succeeded but whose answer was lost is sent again by "Try again", and joined the parcel's
-- note twice. The same content sent again to the same parcel by the same person within 10 minutes is now the file added
-- the first time, whose details the answer gives, before the limits are counted: the fifth file sent again is no sixth.
-- A file removed in between is added again. The rest is 20261125200000_parcel_notes.
create or replace function public.add_package_file(
  p_package_id uuid,
  p_name text,
  p_content_type text,
  p_content text,
  p_thumbnail text default null,
  p_width integer default null,
  p_height integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
<<upload>>
declare
  actor_id uuid := auth.uid();
  file_name text := btrim(coalesce(p_name, ''));
  content bytea;
  thumbnail bytea;
  -- Whether the content's first bytes are those of its type.
  typed boolean;
  added public.package_files;
begin
  if actor_id is null then
    raise exception 'A sign-in is required' using errcode = '42501';
  end if;
  if char_length(file_name) not between 1 and 120 then
    raise exception 'Invalid file name' using errcode = '22023';
  end if;
  content := decode(coalesce(p_content, ''), 'base64');
  thumbnail := decode(p_thumbnail, 'base64');
  if octet_length(content) > 10485760 then
    raise exception 'Files can be at most 10 MB' using errcode = 'PF003';
  end if;
  typed := case p_content_type
    when 'image/jpeg' then substring(content from 1 for 3) = '\xffd8ff'::bytea
    when 'image/png' then substring(content from 1 for 8) = '\x89504e470d0a1a0a'::bytea
    when 'image/webp' then substring(content from 1 for 4) = '\x52494646'::bytea
      and substring(content from 9 for 4) = '\x57454250'::bytea
    when 'application/pdf' then substring(content from 1 for 5) = '\x255044462d'::bytea
    else false
  end;
  if not typed then
    raise exception 'Not a photo or PDF of its type' using errcode = 'PF004';
  end if;
  if thumbnail is not null and (
    p_content_type = 'application/pdf'
    or octet_length(thumbnail) > 1048576
    or not (substring(thumbnail from 1 for 3) = '\xffd8ff'::bytea
      or (substring(thumbnail from 1 for 4) = '\x52494646'::bytea and substring(thumbnail from 9 for 4) = '\x57454250'::bytea))
  ) then
    raise exception 'Invalid thumbnail' using errcode = '22023';
  end if;
  if (p_content_type = 'application/pdf' and (p_width is not null or p_height is not null))
      or p_width <= 0 or p_height <= 0 then
    raise exception 'Invalid dimensions' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('package_files:' || actor_id::text, 0));
  -- A merge of the parcel waits for the file, then moves it.
  perform 1 from public.packages where id = p_package_id and user_id = actor_id for share;
  if not found then
    raise exception 'Package not found' using errcode = 'P0002';
  end if;
  select file.* into added
  from public.package_files as file
  join public.package_file_contents as stored on stored.file_id = file.id
  where file.package_id = p_package_id and file.user_id = actor_id
    and file.created_at > now() - interval '10 minutes'
    and file.content_type = p_content_type and file.size = octet_length(upload.content)
    and stored.content = upload.content
  order by file.created_at desc
  limit 1;
  if found then
    return jsonb_build_object(
      'id', added.id, 'name', added.name, 'content_type', added.content_type, 'size', added.size,
      'width', added.width, 'height', added.height, 'created_at', added.created_at
    );
  end if;
  if (select count(*) from public.package_files where package_id = p_package_id) >= 5 then
    raise exception 'A parcel holds up to 5 files' using errcode = 'PF001';
  end if;
  if (select coalesce(sum(size), 0) from public.package_files where user_id = actor_id) + octet_length(content) > 209715200 then
    raise exception 'The account''s 200 MB for files are used' using errcode = 'PF002';
  end if;

  insert into public.package_files (package_id, user_id, name, content_type, size, width, height)
  values (p_package_id, actor_id, file_name, p_content_type, octet_length(content), p_width, p_height)
  returning * into added;
  insert into public.package_file_contents (file_id, content, thumbnail) values (added.id, content, thumbnail);
  return jsonb_build_object(
    'id', added.id, 'name', added.name, 'content_type', added.content_type, 'size', added.size,
    'width', added.width, 'height', added.height, 'created_at', added.created_at
  );
end;
$$;

insert into public.applied_migrations (name) values ('20261224200000_same_file_sent_again') on conflict do nothing;
