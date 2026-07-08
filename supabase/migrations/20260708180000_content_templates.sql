-- Phase 8: Content Templates

create type public.template_category as enum (
  'general',
  'nursing',
  'elderly',
  'health',
  'promotion'
);

create table public.content_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category public.template_category not null default 'general',
  title text not null,
  caption text not null default '',
  image_urls text[] not null default '{}',
  video_url text,
  is_active boolean not null default true,
  created_by uuid not null references public.profiles (id),
  updated_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_templates_user_name_key unique (user_id, name)
);

create index content_templates_user_id_idx on public.content_templates (user_id);
create index content_templates_category_idx on public.content_templates (category);
create index content_templates_is_active_idx on public.content_templates (is_active);

create trigger content_templates_updated_at
before update on public.content_templates
for each row
execute function public.handle_updated_at();

alter table public.content_templates enable row level security;

create policy "Users manage own content templates"
on public.content_templates
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Super admins manage all content templates"
on public.content_templates
for all
to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());
