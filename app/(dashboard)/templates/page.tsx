import { TemplatesStatsCards } from "@/components/features/templates/templates-stats";
import { TemplatesTable } from "@/components/features/templates/templates-table";
import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { requireAuth } from "@/lib/auth/session";
import {
  computeTemplatesStats,
  getTemplatesForUser,
} from "@/lib/services/templates.service";

export default async function TemplatesPage() {
  const session = await requireAuth();
  const templates = await getTemplatesForUser(session.userId);
  const stats = computeTemplatesStats(templates);

  return (
    <>
      <DashboardHeader
        title="Content Templates"
        description="เทมเพลตคอนเทนต์สำเร็จรูป — เลือกมาแก้ก่อนโพสต์"
      />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        {templates.length > 0 ? <TemplatesStatsCards stats={stats} /> : null}
        <TemplatesTable templates={templates} />
      </div>
    </>
  );
}
