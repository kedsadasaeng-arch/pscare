import { PageGroupsStats } from "@/components/features/groups/page-groups-stats";
import { PageGroupsTable } from "@/components/features/groups/page-groups-table";
import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { requireAuth } from "@/lib/auth/session";
import { getFacebookPagesForUser } from "@/lib/services/facebook.service";
import { getPageGroupsForUser } from "@/lib/services/page-groups.service";

export default async function PageGroupsPage() {
  const session = await requireAuth();
  const [groups, pages] = await Promise.all([
    getPageGroupsForUser(session.userId),
    getFacebookPagesForUser(session.userId),
  ]);

  return (
    <>
      <DashboardHeader
        title="Page Groups"
        description="จัดกลุ่มเพจตามคอนเทนต์ เช่น เฝ้าไข้ ศูนย์อุดร ศูนย์ชัยภูมิ"
      />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        {groups.length > 0 ? <PageGroupsStats groups={groups} /> : null}
        <PageGroupsTable groups={groups} pages={pages} />
      </div>
    </>
  );
}
