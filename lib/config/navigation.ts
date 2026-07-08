import {
  CalendarDays,
  FileText,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  ScrollText,
  Settings,
  Share2,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { canAccessPath } from "@/lib/auth/rbac";
import type { UserRole } from "@/types";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  description?: string;
};

export const mainNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "ภาพรวมระบบ",
  },
  {
    title: "Facebook Pages",
    href: "/pages",
    icon: Share2,
    description: "จัดการเพจ Facebook",
  },
  {
    title: "Page Groups",
    href: "/groups",
    icon: Users,
    description: "จัดกลุ่มเพจตามคอนเทนต์",
  },
  {
    title: "Posts",
    href: "/posts",
    icon: FileText,
    description: "สร้างและจัดการโพสต์",
  },
  {
    title: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
    description: "ปฏิทินโพสต์",
  },
  {
    title: "Publish Logs",
    href: "/logs",
    icon: ScrollText,
    description: "ประวัติการโพสต์",
  },
  {
    title: "Media Library",
    href: "/media",
    icon: Images,
    description: "คลังรูปและวิดีโอ",
  },
  {
    title: "Templates",
    href: "/templates",
    icon: LayoutTemplate,
    description: "เทมเพลตคอนเทนต์",
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    description: "ตั้งค่าระบบ",
  },
];

export function getNavItemsForRole(role: UserRole) {
  return mainNavItems.filter((item) => canAccessPath(role, item.href));
}

export const contentGroupExamples = [
  { name: "เฝ้าไข้", color: "#3b82f6" },
  { name: "ศูนย์อุดร", color: "#22c55e" },
  { name: "ศูนย์ชัยภูมิ", color: "#f59e0b" },
] as const;
