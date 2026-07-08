import { MediaGrid } from "@/components/features/media/media-grid";
import { MediaCleanupCard } from "@/components/features/media/media-cleanup-card";
import { MediaStatsCards } from "@/components/features/media/media-stats";
import { MediaUploadCard } from "@/components/features/media/media-upload-card";
import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { requireAuth } from "@/lib/auth/session";
import {
  computeMediaFolders,
  computeMediaStats,
  getMediaForUser,
} from "@/lib/services/media.service";

export default async function MediaLibraryPage() {
  const session = await requireAuth();
  const items = await getMediaForUser(session.userId);
  const stats = computeMediaStats(items);
  const folders = computeMediaFolders(items);

  return (
    <>
      <DashboardHeader
        title="Media Library"
        description="อัปโหลด จัดโฟลเดอร์ ดูตัวอย่าง และ reuse รูป/วิดีโอ"
      />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        {items.length > 0 ? <MediaStatsCards stats={stats} /> : null}
        <MediaUploadCard userId={session.userId} />
        <MediaCleanupCard />
        <MediaGrid items={items} folders={folders} />
      </div>
    </>
  );
}
