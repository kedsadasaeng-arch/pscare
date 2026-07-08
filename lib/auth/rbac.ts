import type { UserRole } from "@/types";

export type Permission =
  | "dashboard.view"
  | "pages.manage"
  | "groups.manage"
  | "posts.manage"
  | "posts.publish"
  | "posts.schedule"
  | "calendar.view"
  | "logs.view"
  | "media.manage"
  | "templates.manage"
  | "settings.manage"
  | "users.manage";

const rolePermissions: Record<UserRole, Permission[] | readonly ["*"]> = {
  super_admin: ["*"],
  admin: [
    "dashboard.view",
    "pages.manage",
    "groups.manage",
    "posts.manage",
    "posts.publish",
    "posts.schedule",
    "calendar.view",
    "logs.view",
    "media.manage",
    "templates.manage",
  ],
  editor: ["dashboard.view", "posts.manage", "media.manage", "templates.manage"],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  const permissions = rolePermissions[role];

  if (permissions.length === 1 && permissions[0] === "*") {
    return true;
  }

  return (permissions as Permission[]).includes(permission);
}

export function canAccessPath(role: UserRole, pathname: string): boolean {
  const routePermissions: Array<{ prefix: string; permission: Permission }> = [
    { prefix: "/dashboard", permission: "dashboard.view" },
    { prefix: "/pages", permission: "pages.manage" },
    { prefix: "/groups", permission: "groups.manage" },
    { prefix: "/posts", permission: "posts.manage" },
    { prefix: "/calendar", permission: "calendar.view" },
    { prefix: "/logs", permission: "logs.view" },
    { prefix: "/media", permission: "media.manage" },
    { prefix: "/templates", permission: "templates.manage" },
    { prefix: "/settings", permission: "settings.manage" },
  ];

  const matchedRoute = routePermissions.find((route) => pathname.startsWith(route.prefix));

  if (!matchedRoute) {
    return true;
  }

  return hasPermission(role, matchedRoute.permission);
}

export const roleLabels: Record<UserRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  editor: "Editor",
};
