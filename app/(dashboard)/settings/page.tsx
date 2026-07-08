import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { FacebookConnectionCard } from "@/components/features/facebook/facebook-connection-card";
import { TokenAlertsCard } from "@/components/features/settings/token-alerts-card";
import { UsersManagementTable } from "@/components/features/settings/users-management-table";
import { hasPermission } from "@/lib/auth/rbac";
import { requireAuth } from "@/lib/auth/session";
import { getFacebookConnection } from "@/lib/services/facebook.service";
import { getSettingsOverview } from "@/lib/services/settings.service";

export default async function SettingsPage() {
  const session = await requireAuth();
  const canManageUsers = hasPermission(session.profile.role, "users.manage");
  const [overview, connection] = await Promise.all([
    getSettingsOverview(session.userId, canManageUsers),
    getFacebookConnection(session.userId),
  ]);

  return (
    <>
      <DashboardHeader
        title="Settings"
        description="Facebook Connection, Token Alerts, การตั้งค่าระบบ"
      />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <FacebookConnectionCard connection={connection} />
        <TokenAlertsCard items={overview.tokenAlerts.items} />
        {canManageUsers && overview.users ? (
          <UsersManagementTable profiles={overview.users.profiles} currentUserId={session.userId} />
        ) : null}
      </div>
    </>
  );
}
