-- Phase 10: Queue
-- Processes scheduled posts per-page with retry and backoff.

alter table public.post_targets
  add column if not exists attempt_count integer not null default 0,
  add column if not exists last_attempt_at timestamptz,
  add column if not exists next_attempt_at timestamptz,
  add column if not exists locked_at timestamptz;

create index if not exists post_targets_next_attempt_idx
  on public.post_targets (next_attempt_at)
  where status = 'failed';

create index if not exists post_targets_attempt_count_idx
  on public.post_targets (attempt_count)
  where status = 'failed';

create or replace function public.claim_next_queue_targets(batch_size integer default 25)
returns table (target_id uuid, post_id uuid, user_id uuid, page_id uuid, attempt_count integer)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() <> 'service_role' then
    raise exception 'forbidden';
  end if;

  return query
  with eligible as (
    select
      t.id as target_id,
      t.post_id,
      t.user_id,
      t.page_id,
      t.attempt_count
    from public.post_targets t
    join public.posts p on p.id = t.post_id
    where p.status = 'publishing'
      and t.status in ('draft', 'failed', 'scheduled')
      and t.attempt_count < 3
      and (t.next_attempt_at is null or t.next_attempt_at <= now())
    order by
      coalesce(t.next_attempt_at, 'epoch'::timestamptz) asc,
      t.updated_at asc
    limit greatest(batch_size, 1)
    for update of t skip locked
  ),
  claimed as (
    update public.post_targets t
    set
      status = 'publishing',
      attempt_count = t.attempt_count + 1,
      last_attempt_at = now(),
      next_attempt_at = null,
      locked_at = now(),
      updated_at = now()
    from eligible e
    where t.id = e.target_id
    returning t.id as target_id, t.post_id, t.user_id, t.page_id, t.attempt_count
  )
  select claimed.target_id, claimed.post_id, claimed.user_id, claimed.page_id, claimed.attempt_count from claimed;
end;
$$;

revoke all on function public.claim_next_queue_targets(integer) from public;
grant execute on function public.claim_next_queue_targets(integer) to service_role;

