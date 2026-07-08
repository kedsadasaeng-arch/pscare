"use client";

import { LogOut } from "lucide-react";

import { logoutAction } from "@/lib/auth/actions";
import { roleLabels } from "@/lib/auth/rbac";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { Profile } from "@/types/database";

type UserNavProps = {
  profile: Profile;
};

export function UserNav({ profile }: UserNavProps) {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="px-2 py-1.5">
          <p className="truncate text-sm font-medium">
            {profile.full_name || profile.email}
          </p>
          <p className="text-muted-foreground truncate text-xs">{profile.email}</p>
          <p className="text-muted-foreground mt-1 text-xs">{roleLabels[profile.role]}</p>
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <form action={logoutAction}>
          <SidebarMenuButton type="submit" tooltip="ออกจากระบบ">
            <LogOut />
            <span>ออกจากระบบ</span>
          </SidebarMenuButton>
        </form>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
