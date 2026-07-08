"use server";

import { revalidatePath } from "next/cache";

import { requireAuth } from "@/lib/auth/session";
import {
  dismissAllNewPages,
  updateFacebookPage,
} from "@/lib/services/facebook-pages.service";
import { updateFacebookPageSchema } from "@/lib/validations/facebook-page";

export async function updateFacebookPageAction(pageId: string, formData: FormData) {
  const session = await requireAuth();

  const parsed = updateFacebookPageSchema.safeParse({
    is_active: formData.get("is_active") === "true",
    notes: String(formData.get("notes") ?? ""),
    default_group_id: (() => {
      const value = formData.get("default_group_id");
      if (value === null || value === undefined || value === "") {
        return null;
      }
      return String(value);
    })(),
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await updateFacebookPage(session.userId, pageId, parsed.data);
    revalidatePath("/pages");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "บันทึกไม่สำเร็จ",
    };
  }
}

export async function dismissNewPagesAction() {
  const session = await requireAuth();

  try {
    await dismissAllNewPages(session.userId);
    revalidatePath("/pages");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ดำเนินการไม่สำเร็จ",
    };
  }
}
