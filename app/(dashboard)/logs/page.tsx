import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { PublishLogsTable } from "@/components/features/logs/publish-logs-table";
import { requireAuth } from "@/lib/auth/session";
import { getPublishLogsForUser } from "@/lib/services/publish-logs.service";

export default async function PublishLogsPage() {
  const session = await requireAuth();
  const logs = await getPublishLogsForUser(session.userId);

  return (
    <>
      <DashboardHeader
        title="Publish Logs"
        description="ประวัติการโพสต์ Success / Failed / Retry"
      />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <PublishLogsTable logs={logs} />
      </div>
    </>
  );
}
