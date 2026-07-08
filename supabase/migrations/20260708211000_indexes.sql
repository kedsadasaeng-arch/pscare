-- Phase 16: Performance indexes

-- Publish logs: query by user_id + updated_at desc
create index if not exists post_targets_user_updated_at_idx
  on public.post_targets (user_id, updated_at desc);

-- Queue: quickly find retryable targets for a user
create index if not exists post_targets_user_status_next_attempt_idx
  on public.post_targets (user_id, status, next_attempt_at);

-- Calendar: month queries by user_id + publish_at
create index if not exists posts_user_publish_at_idx
  on public.posts (user_id, publish_at)
  where publish_at is not null;

