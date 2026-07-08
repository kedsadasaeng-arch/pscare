"use server";

import { revalidatePath } from "next/cache";

import { hasPermission } from "@/lib/auth/rbac";
import { requireAuth } from "@/lib/auth/session";
import { updateUserProfileAdmin } from "@/lib/services/users.service";
import type { UserRole } from "@/types";

export async function updateUserAdminAction(input: {
  profileId: string;
  role?: UserRole;
  is_active?: boolean;
}) {
  const session = await requireAuth();

  if (!hasPermission(session.profile.role, "users.manage")) {
    return { success: false as const, error: "ไม่มีสิทธิ์จัดการผู้ใช้" };
  }

  try {
    await updateUserProfileAdmin(input.profileId, {
      role: input.role,
      is_active: input.is_active,
    });
    revalidatePath("/settings");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "อัปเดตผู้ใช้ไม่สำเร็จ",
    };
  }
}

