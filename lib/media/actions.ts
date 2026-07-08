"use server";

import { revalidatePath } from "next/cache";

import { requireAuth } from "@/lib/auth/session";
import {
  bulkDeleteMedia,
  deleteMedia,
  deleteMediaByMonth,
  registerMedia,
  updateMedia,
} from "@/lib/services/media.service";
import { registerMediaSchema, updateMediaSchema } from "@/lib/validations/media";

function parseMediaIds(value: FormDataEntryValue | null) {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(String(value));
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export async function registerMediaAction(formData: FormData) {
  const session = await requireAuth();

  const parsed = registerMediaSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    folder: String(formData.get("folder") ?? "general"),
    mime_type: String(formData.get("mime_type") ?? ""),
    file_size: Number(formData.get("file_size") ?? 0),
    storage_bucket: formData.get("storage_bucket"),
    storage_path: String(formData.get("storage_path") ?? ""),
    public_url: String(formData.get("public_url") ?? ""),
    width: (() => {
      const value = formData.get("width");
      return value ? Number(value) : null;
    })(),
    height: (() => {
      const value = formData.get("height");
      return value ? Number(value) : null;
    })(),
    duration_seconds: (() => {
      const value = formData.get("duration_seconds");
      return value ? Number(value) : null;
    })(),
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    const media = await registerMedia(session.userId, parsed.data);
    revalidatePath("/media");
    return { success: true as const, data: media };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "บันทึกไฟล์ไม่สำเร็จ",
    };
  }
}

export async function updateMediaAction(mediaId: string, formData: FormData) {
  const session = await requireAuth();

  const parsed = updateMediaSchema.safeParse({
    name: formData.get("name") ? String(formData.get("name")) : undefined,
    folder: formData.get("folder") ? String(formData.get("folder")) : undefined,
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await updateMedia(session.userId, mediaId, parsed.data);
    revalidatePath("/media");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "บันทึกไม่สำเร็จ",
    };
  }
}

export async function deleteMediaAction(mediaId: string) {
  const session = await requireAuth();

  try {
    await deleteMedia(session.userId, mediaId);
    revalidatePath("/media");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ลบไม่สำเร็จ",
    };
  }
}

export async function bulkDeleteMediaAction(formData: FormData) {
  const session = await requireAuth();
  const mediaIds = parseMediaIds(formData.get("media_ids"));

  if (mediaIds.length === 0) {
    return { success: false as const, error: "กรุณาเลือกไฟล์" };
  }

  try {
    await bulkDeleteMedia(session.userId, mediaIds);
    revalidatePath("/media");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ลบไม่สำเร็จ",
    };
  }
}

export async function deleteMediaByMonthAction(yearMonth: string) {
  const session = await requireAuth();

  try {
    const result = await deleteMediaByMonth(session.userId, yearMonth);
    revalidatePath("/media");
    return { success: true as const, deletedCount: result.deletedCount };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ลบไม่สำเร็จ",
    };
  }
}
