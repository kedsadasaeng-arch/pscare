import { ConnectionAlerts } from "@/components/features/facebook/connection-alerts";
import { FacebookConnectionCard } from "@/components/features/facebook/facebook-connection-card";
import { FacebookPagesStats } from "@/components/features/facebook/facebook-pages-stats";
import { FacebookPagesTable } from "@/components/features/facebook/facebook-pages-table";
import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { requireAuth } from "@/lib/auth/session";
import { computeFacebookPagesStats } from "@/lib/facebook/page-utils";
import {
  getFacebookConnection,
  getFacebookPagesForUser,
} from "@/lib/services/facebook.service";
import {
  getActivePageGroupsForUser,
  getPageGroupsByPageId,
} from "@/lib/services/page-groups.service";

type FacebookPagesPageProps = {
  searchParams: Promise<{
    connected?: string;
    pages?: string;
    name?: string;
    error?: string;
  }>;
};

export default async function FacebookPagesPage({ searchParams }: FacebookPagesPageProps) {
  const session = await requireAuth();
  const params = await searchParams;
  const connection = await getFacebookConnection(session.userId);
  const pages = connection ? await getFacebookPagesForUser(session.userId) : [];
  const [groups, groupsByPageId] = connection
    ? await Promise.all([
        getActivePageGroupsForUser(session.userId),
        getPageGroupsByPageId(session.userId),
      ])
    : [[], {}];
  const stats = computeFacebookPagesStats(pages);

  return (
    <>
      <DashboardHeader
        title="Facebook Pages"
        description="เชื่อม Facebook, Sync Pages, จัดการ Page Token"
      />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <ConnectionAlerts
          connected={params.connected}
          pages={params.pages}
          name={params.name}
          error={params.error}
        />
        <FacebookConnectionCard connection={connection} />
        {pages.length > 0 ? <FacebookPagesStats stats={stats} /> : null}
        <FacebookPagesTable
          pages={pages}
          groupsByPageId={groupsByPageId}
          groups={groups}
        />
      </div>
    </>
  );
}
