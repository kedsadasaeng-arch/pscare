import { AppSidebar } from "@/components/features/layout/app-sidebar";
import { requireAuth } from "@/lib/auth/session";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth();

  return (
    <SidebarProvider>
      <AppSidebar profile={session.profile} role={session.profile.role} />
      <SidebarInset className="flex min-h-svh flex-col">{children}</SidebarInset>
    </SidebarProvider>
  );
}
