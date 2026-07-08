-- Phase 16: Optimization helpers

create or replace function public.get_media_stats(p_user_id uuid)
returns table (total integer, total_size bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    count(*)::integer as total,
    coalesce(sum(file_size), 0)::bigint as total_size
  from public.media_library
  where user_id = p_user_id
    and (auth.uid() = p_user_id or public.is_super_admin());
$$;

revoke all on function public.get_media_stats(uuid) from public;
grant execute on function public.get_media_stats(uuid) to authenticated;

create or replace function public.get_post_status_counts(p_user_id uuid)
returns table (status public.post_status, count integer)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.status,
    count(*)::integer as count
  from public.posts p
  where p.user_id = p_user_id
    and (auth.uid() = p_user_id or public.is_super_admin())
  group by p.status;
$$;

revoke all on function public.get_post_status_counts(uuid) from public;
grant execute on function public.get_post_status_counts(uuid) to authenticated;

