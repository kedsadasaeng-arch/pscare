import { PostsStatsCards } from "@/components/features/posts/posts-stats";
import { PostsTable } from "@/components/features/posts/posts-table";
import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { hasPermission } from "@/lib/auth/rbac";
import { requireAuth } from "@/lib/auth/session";
import { getFacebookPagesForUser } from "@/lib/services/facebook.service";
import { getPageGroupsForUser } from "@/lib/services/page-groups.service";
import { computePostsStats, getPostsForUser } from "@/lib/services/posts.service";
import {
  computeMediaFolders,
  getMediaForUser,
} from "@/lib/services/media.service";
import { getTemplatesForUser } from "@/lib/services/templates.service";

export default async function PostsPage() {
  const session = await requireAuth();
  const [posts, groups, pages, mediaItems, templates] = await Promise.all([
    getPostsForUser(session.userId),
    getPageGroupsForUser(session.userId),
    getFacebookPagesForUser(session.userId),
    getMediaForUser(session.userId),
    getTemplatesForUser(session.userId, true),
  ]);
  const stats = computePostsStats(posts);
  const mediaFolders = computeMediaFolders(mediaItems);

  return (
    <>
      <DashboardHeader
        title="Posts"
        description="สร้าง แก้ไข ตั้งเวลา และโพสต์ไปหลายเพจพร้อมกัน"
      />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        {posts.length > 0 ? <PostsStatsCards stats={stats} /> : null}
        <PostsTable
          userId={session.userId}
          posts={posts}
          groups={groups}
          pages={pages}
          mediaItems={mediaItems}
          mediaFolders={mediaFolders}
          templates={templates}
          canPublish={hasPermission(session.profile.role, "posts.publish")}
          canSchedule={hasPermission(session.profile.role, "posts.schedule")}
        />
      </div>
    </>
  );
}
