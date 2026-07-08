import { createClient } from "@/lib/supabase/server";
import type { PostStatus } from "@/types";

export type DashboardStats = {
  pagesTotal: number;
  pagesActive: number;
  groupsTotal: number;
  postsByStatus: Record<PostStatus, number>;
  scheduledDueSoon: number;
  queueRetrying: number;
  templatesTotal: number;
  templatesActive: number;
  mediaTotal: number;
  mediaSizeTotal: number;
  updatedAt: string;
};

export type RecentPostRow = {
  id: string;
  title: string;
  status: PostStatus;
  publish_at: string | null;
  updated_at: string;
};

export type DashboardOverview = {
  stats: DashboardStats;
  upcomingScheduled: RecentPostRow[];
  recentFailures: RecentPostRow[];
};

function emptyPostsByStatus(): Record<PostStatus, number> {
  return {
    draft: 0,
    scheduled: 0,
    publishing: 0,
    published: 0,
    failed: 0,
    cancelled: 0,
  };
}

export async function getDashboardOverview(userId: string): Promise<DashboardOverview> {
  const supabase = await createClient();

  const now = new Date();
  const in30Min = new Date(now.getTime() + 30 * 60_000).toISOString();

  const [
    pagesTotalRes,
    pagesActiveRes,
    groupsTotalRes,
    templatesTotalRes,
    templatesActiveRes,
    mediaStatsRes,
    postsStatusCountsRes,
    scheduledDueSoonRes,
    queueRetryRes,
    upcomingScheduledRes,
    recentFailuresRes,
  ] = await Promise.all([
    supabase.from("facebook_pages").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase
      .from("facebook_pages")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_active", true),
    supabase.from("page_groups").select("id", { count: "exact", head: true }).eq("user_id", userId),
    supabase
      .from("content_templates")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("content_templates")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_active", true),
    supabase.rpc("get_media_stats", { p_user_id: userId }),
    supabase.rpc("get_post_status_counts", { p_user_id: userId }),
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "scheduled")
      .lte("publish_at", in30Min),
    supabase
      .from("post_targets")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "failed")
      .not("next_attempt_at", "is", null),
    supabase
      .from("posts")
      .select("id,title,status,publish_at,updated_at")
      .eq("user_id", userId)
      .eq("status", "scheduled")
      .not("publish_at", "is", null)
      .order("publish_at", { ascending: true })
      .limit(8),
    supabase
      .from("posts")
      .select("id,title,status,publish_at,updated_at")
      .eq("user_id", userId)
      .eq("status", "failed")
      .order("updated_at", { ascending: false })
      .limit(8),
  ]);

  const firstError =
    pagesTotalRes.error ??
    pagesActiveRes.error ??
    groupsTotalRes.error ??
    templatesTotalRes.error ??
    templatesActiveRes.error ??
    mediaStatsRes.error ??
    postsStatusCountsRes.error ??
    scheduledDueSoonRes.error ??
    queueRetryRes.error ??
    upcomingScheduledRes.error ??
    recentFailuresRes.error;

  if (firstError) {
    throw new Error(firstError.message);
  }

  const postsByStatus = emptyPostsByStatus();
  for (const row of postsStatusCountsRes.data ?? []) {
    const status = row.status as PostStatus;
    if (status in postsByStatus) {
      postsByStatus[status] = Number(row.count) || 0;
    }
  }

  const mediaTotal = Number(mediaStatsRes.data?.[0]?.total ?? 0);
  const mediaSizeTotal = Number(mediaStatsRes.data?.[0]?.total_size ?? 0);

  const stats: DashboardStats = {
    pagesTotal: pagesTotalRes.count ?? 0,
    pagesActive: pagesActiveRes.count ?? 0,
    groupsTotal: groupsTotalRes.count ?? 0,
    postsByStatus,
    scheduledDueSoon: scheduledDueSoonRes.count ?? 0,
    queueRetrying: queueRetryRes.count ?? 0,
    templatesTotal: templatesTotalRes.count ?? 0,
    templatesActive: templatesActiveRes.count ?? 0,
    mediaTotal,
    mediaSizeTotal,
    updatedAt: new Date().toISOString(),
  };

  const upcomingScheduled = (upcomingScheduledRes.data ?? []) as RecentPostRow[];
  const recentFailures = (recentFailuresRes.data ?? []) as RecentPostRow[];

  return { stats, upcomingScheduled, recentFailures };
}

