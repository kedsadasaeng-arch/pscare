-- Phase 5: Page Groups

create table public.page_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text,
  color text not null default '#3b82f6',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint page_groups_user_name_key unique (user_id, name)
);

create table public.page_group_items (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.page_groups (id) on delete cascade,
  page_id uuid not null references public.facebook_pages (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint page_group_items_group_page_key unique (group_id, page_id)
);

alter table public.facebook_pages
  add column default_group_id uuid references public.page_groups (id) on delete set null;

create index page_groups_user_id_idx on public.page_groups (user_id);
create index page_group_items_group_id_idx on public.page_group_items (group_id);
create index page_group_items_page_id_idx on public.page_group_items (page_id);
create index facebook_pages_default_group_id_idx on public.facebook_pages (default_group_id);

create trigger page_groups_updated_at
before update on public.page_groups
for each row
execute function public.handle_updated_at();

alter table public.page_groups enable row level security;
alter table public.page_group_items enable row level security;

create policy "Users manage own page groups"
on public.page_groups
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all page groups"
on public.page_groups
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "Users manage own page group items"
on public.page_group_items
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all page group items"
on public.page_group_items
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());
