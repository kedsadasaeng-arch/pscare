import { describe, expect, it } from "vitest";

import { canAccessPath, hasPermission } from "@/lib/auth/rbac";

describe("rbac", () => {
  it("super_admin has all permissions", () => {
    expect(hasPermission("super_admin", "users.manage")).toBe(true);
    expect(hasPermission("super_admin", "settings.manage")).toBe(true);
  });

  it("admin cannot manage users", () => {
    expect(hasPermission("admin", "users.manage")).toBe(false);
    expect(hasPermission("admin", "settings.manage")).toBe(false); // only super admin
  });

  it("editor cannot access protected modules", () => {
    expect(canAccessPath("editor", "/pages")).toBe(false);
    expect(canAccessPath("editor", "/groups")).toBe(false);
    expect(canAccessPath("editor", "/media")).toBe(true);
    expect(canAccessPath("editor", "/templates")).toBe(true);
    expect(canAccessPath("editor", "/calendar")).toBe(false);
    expect(canAccessPath("editor", "/logs")).toBe(false);
  });
});

