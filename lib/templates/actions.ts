"use server";

import { revalidatePath } from "next/cache";

import { requireAuth } from "@/lib/auth/session";
import {
  cloneTemplate,
  createTemplate,
  deleteTemplate,
  seedExampleTemplates,
  updateTemplate,
} from "@/lib/services/templates.service";
import { parseImageUrls, templateFormSchema } from "@/lib/validations/template";

function parseTemplateFormData(formData: FormData) {
  const videoUrl = String(formData.get("video_url") ?? "").trim();

  return templateFormSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    category: formData.get("category") ?? "general",
    title: String(formData.get("title") ?? ""),
    caption: String(formData.get("caption") ?? ""),
    image_urls: parseImageUrls(String(formData.get("image_urls") ?? "")),
    video_url: videoUrl || null,
    is_active: formData.get("is_active") === "true",
  });
}

export async function createTemplateAction(formData: FormData) {
  const session = await requireAuth();
  const parsed = parseTemplateFormData(formData);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await createTemplate(session.userId, parsed.data);
    revalidatePath("/templates");
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "สร้างเทมเพลตไม่สำเร็จ",
    };
  }
}

export async function updateTemplateAction(templateId: string, formData: FormData) {
  const session = await requireAuth();
  const parsed = parseTemplateFormData(formData);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await updateTemplate(session.userId, templateId, parsed.data);
    revalidatePath("/templates");
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "บันทึกไม่สำเร็จ",
    };
  }
}

export async function deleteTemplateAction(templateId: string) {
  const session = await requireAuth();

  try {
    await deleteTemplate(session.userId, templateId);
    revalidatePath("/templates");
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ลบไม่สำเร็จ",
    };
  }
}

export async function cloneTemplateAction(templateId: string) {
  const session = await requireAuth();

  try {
    await cloneTemplate(session.userId, templateId);
    revalidatePath("/templates");
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "คัดลอกไม่สำเร็จ",
    };
  }
}

export async function seedExampleTemplatesAction() {
  const session = await requireAuth();

  try {
    const result = await seedExampleTemplates(session.userId);
    revalidatePath("/templates");
    revalidatePath("/posts");
    return { success: true as const, created: result.created };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "สร้างตัวอย่างไม่สำเร็จ",
    };
  }
}
