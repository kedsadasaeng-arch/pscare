-- Phase 6: Posts

create type public.post_status as enum (
  'draft',
  'scheduled',
  'publishing',
  'published',
  'failed',
  'cancelled'
);

create type public.publish_type as enum ('now', 'schedule');

create type public.post_destination_type as enum ('group', 'manual');

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  caption text not null default '',
  destination_type public.post_destination_type not null default 'group',
  group_id uuid references public.page_groups (id) on delete set null,
  publish_type public.publish_type not null default 'now',
  publish_at timestamptz,
  status public.post_status not null default 'draft',
  created_by uuid not null references public.profiles (id),
  updated_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.post_targets (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  page_id uuid not null references public.facebook_pages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status public.post_status not null default 'draft',
  facebook_post_id text,
  error_message text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint post_targets_post_page_key unique (post_id, page_id)
);

create table public.post_images (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.post_videos (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  url text not null,
  created_at timestamptz not null default now()
);

create index posts_user_id_idx on public.posts (user_id);
create index posts_status_idx on public.posts (status);
create index posts_publish_at_idx on public.posts (publish_at) where status = 'scheduled';
create index posts_group_id_idx on public.posts (group_id);
create index post_targets_post_id_idx on public.post_targets (post_id);
create index post_targets_page_id_idx on public.post_targets (page_id);
create index post_images_post_id_idx on public.post_images (post_id);
create index post_videos_post_id_idx on public.post_videos (post_id);

create trigger posts_updated_at
before update on public.posts
for each row
execute function public.handle_updated_at();

create trigger post_targets_updated_at
before update on public.post_targets
for each row
execute function public.handle_updated_at();

alter table public.posts enable row level security;
alter table public.post_targets enable row level security;
alter table public.post_images enable row level security;
alter table public.post_videos enable row level security;

create policy "Users manage own posts"
on public.posts
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all posts"
on public.posts
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "Users manage own post targets"
on public.post_targets
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all post targets"
on public.post_targets
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "Users manage own post images"
on public.post_images
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all post images"
on public.post_images
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "Users manage own post videos"
on public.post_videos
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all post videos"
on public.post_videos
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());
