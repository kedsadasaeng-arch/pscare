"use server";

import { revalidatePath } from "next/cache";

import { requireAuth } from "@/lib/auth/session";
import {
  createPageGroup,
  deletePageGroup,
  updatePageGroup,
} from "@/lib/services/page-groups.service";
import { pageGroupSchema } from "@/lib/validations/page-group";

function parsePageIds(value: FormDataEntryValue | null) {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(String(value));

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export async function createPageGroupAction(formData: FormData) {
  const session = await requireAuth();

  const parsed = pageGroupSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    color: String(formData.get("color") ?? "#3b82f6"),
    is_active: formData.get("is_active") === "true",
    page_ids: parsePageIds(formData.get("page_ids")),
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await createPageGroup(session.userId, parsed.data);
    revalidatePath("/groups");
    revalidatePath("/pages");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "สร้างกลุ่มไม่สำเร็จ",
    };
  }
}

export async function updatePageGroupAction(groupId: string, formData: FormData) {
  const session = await requireAuth();

  const parsed = pageGroupSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    description: String(formData.get("description") ?? ""),
    color: String(formData.get("color") ?? "#3b82f6"),
    is_active: formData.get("is_active") === "true",
    page_ids: parsePageIds(formData.get("page_ids")),
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await updatePageGroup(session.userId, groupId, parsed.data);
    revalidatePath("/groups");
    revalidatePath("/pages");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "บันทึกไม่สำเร็จ",
    };
  }
}

export async function deletePageGroupAction(groupId: string) {
  const session = await requireAuth();

  try {
    await deletePageGroup(session.userId, groupId);
    revalidatePath("/groups");
    revalidatePath("/pages");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ลบไม่สำเร็จ",
    };
  }
}
