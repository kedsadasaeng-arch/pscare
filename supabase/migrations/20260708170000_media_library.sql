-- Phase 7: Media Library

create type public.media_file_type as enum ('image', 'video');

create table public.media_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  folder text not null default 'general',
  file_type public.media_file_type not null,
  mime_type text not null,
  file_size bigint not null default 0,
  storage_bucket text not null,
  storage_path text not null,
  public_url text not null,
  width integer,
  height integer,
  duration_seconds integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_library_user_storage_path_key unique (user_id, storage_path)
);

create index media_library_user_id_idx on public.media_library (user_id);
create index media_library_folder_idx on public.media_library (user_id, folder);
create index media_library_file_type_idx on public.media_library (file_type);
create index media_library_created_at_idx on public.media_library (created_at desc);

create trigger media_library_updated_at
before update on public.media_library
for each row
execute function public.handle_updated_at();

alter table public.media_library enable row level security;

create policy "Users manage own media"
on public.media_library
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all media"
on public.media_library
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

-- Storage buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'images',
    'images',
    true,
    10485760,
    array['image/jpeg', 'image/png', 'image/gif', 'image/webp']::text[]
  ),
  (
    'videos',
    'videos',
    true,
    104857600,
    array['video/mp4', 'video/quicktime', 'video/webm']::text[]
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage policies: images
create policy "Users upload own images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users read images"
on storage.objects
for select
to authenticated
using (bucket_id = 'images');

create policy "Users update own images"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'images'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users delete own images"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Storage policies: videos
create policy "Users upload own videos"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'videos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users read videos"
on storage.objects
for select
to authenticated
using (bucket_id = 'videos');

create policy "Users update own videos"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'videos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'videos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "Users delete own videos"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'videos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- Public read for published buckets
create policy "Public read images"
on storage.objects
for select
to public
using (bucket_id = 'images');

create policy "Public read videos"
on storage.objects
for select
to public
using (bucket_id = 'videos');
