-- Phase 3: Facebook Integration

create type public.token_status as enum ('active', 'expired', 'invalid');

create table public.facebook_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  facebook_user_id text not null,
  facebook_user_name text,
  access_token text not null,
  token_expires_at timestamptz,
  token_status public.token_status not null default 'active',
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint facebook_connections_user_id_key unique (user_id)
);

create table public.facebook_pages (
  id uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.facebook_connections (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  facebook_page_id text not null,
  page_name text not null,
  category text,
  picture_url text,
  fan_count integer,
  access_token text not null,
  token_status public.token_status not null default 'active',
  is_active boolean not null default true,
  is_new boolean not null default false,
  notes text,
  connected_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint facebook_pages_connection_page_key unique (connection_id, facebook_page_id)
);

create index facebook_connections_user_id_idx on public.facebook_connections (user_id);
create index facebook_pages_user_id_idx on public.facebook_pages (user_id);
create index facebook_pages_facebook_page_id_idx on public.facebook_pages (facebook_page_id);
create index facebook_pages_is_new_idx on public.facebook_pages (is_new) where is_new = true;

create trigger facebook_connections_updated_at
before update on public.facebook_connections
for each row
execute function public.handle_updated_at();

create trigger facebook_pages_updated_at
before update on public.facebook_pages
for each row
execute function public.handle_updated_at();

alter table public.facebook_connections enable row level security;
alter table public.facebook_pages enable row level security;

create policy "Users manage own facebook connections"
on public.facebook_connections
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all facebook connections"
on public.facebook_connections
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "Users manage own facebook pages"
on public.facebook_pages
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all facebook pages"
on public.facebook_pages
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());
