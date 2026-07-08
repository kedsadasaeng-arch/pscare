-- Phase 9: Scheduler
-- Claims due scheduled posts in a concurrency-safe way.

create or replace function public.claim_due_scheduled_posts(batch_size integer default 25)
returns table (post_id uuid, user_id uuid)
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Only allow service role (called from Cron / server).
  if auth.role() <> 'service_role' then
    raise exception 'forbidden';
  end if;

  return query
  with due as (
    select p.id, p.user_id
    from public.posts p
    where p.status = 'scheduled'
      and p.publish_at is not null
      and p.publish_at <= now()
    order by p.publish_at asc
    limit greatest(batch_size, 1)
    for update skip locked
  ),
  updated as (
    update public.posts p
    set
      status = 'publishing',
      updated_at = now()
    from due
    where p.id = due.id
    returning p.id as post_id, p.user_id
  )
  select updated.post_id, updated.user_id from updated;
end;
$$;

revoke all on function public.claim_due_scheduled_posts(integer) from public;
grant execute on function public.claim_due_scheduled_posts(integer) to service_role;

