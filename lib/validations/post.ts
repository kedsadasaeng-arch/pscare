import { z } from "zod";

export const postActionSchema = z.enum(["draft", "publish", "schedule"]);

export const postFormSchema = z
  .object({
    title: z.string().trim().min(1, "กรุณาระบุหัวข้อ").max(200, "หัวข้อยาวเกินไป"),
    caption: z.string().max(63206, "เนื้อหายาวเกินไป").default(""),
    destination_type: z.enum(["group", "manual"]),
    group_id: z.string().uuid().nullable().optional(),
    page_ids: z.array(z.string().uuid()).default([]),
    publish_type: z.enum(["now", "schedule"]).default("now"),
    publish_at: z.string().nullable().optional(),
    image_urls: z.array(z.string().url("URL รูปไม่ถูกต้อง")).max(10, "รูปได้สูงสุด 10 รูป").default([]),
    video_url: z
      .union([z.string().url("URL วิดีโอไม่ถูกต้อง"), z.literal(""), z.null()])
      .optional(),
    action: postActionSchema,
  })
  .superRefine((data, ctx) => {
    if (data.destination_type === "group" && !data.group_id) {
      ctx.addIssue({
        code: "custom",
        message: "กรุณาเลือกกลุ่มเพจ",
        path: ["group_id"],
      });
    }

    if (data.destination_type === "manual" && data.page_ids.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "กรุณาเลือกเพจอย่างน้อย 1 เพจ",
        path: ["page_ids"],
      });
    }

    if (data.action === "schedule") {
      if (!data.publish_at) {
        ctx.addIssue({
          code: "custom",
          message: "กรุณาระบุวันเวลาโพสต์",
          path: ["publish_at"],
        });
        return;
      }

      const publishAt = new Date(data.publish_at);

      if (Number.isNaN(publishAt.getTime())) {
        ctx.addIssue({
          code: "custom",
          message: "รูปแบบวันเวลาไม่ถูกต้อง",
          path: ["publish_at"],
        });
        return;
      }

      if (publishAt.getTime() <= Date.now()) {
        ctx.addIssue({
          code: "custom",
          message: "วันเวลาโพสต์ต้องอยู่ในอนาคต",
          path: ["publish_at"],
        });
      }
    }
  });

export type PostFormInput = z.infer<typeof postFormSchema>;

export const bulkDeletePostsSchema = z.object({
  post_ids: z.array(z.string().uuid()).min(1, "กรุณาเลือกโพสต์"),
});

export const bulkChangeGroupSchema = z.object({
  post_ids: z.array(z.string().uuid()).min(1, "กรุณาเลือกโพสต์"),
  group_id: z.string().uuid("กรุณาเลือกกลุ่ม"),
});

export const bulkSchedulePostsSchema = z.object({
  post_ids: z.array(z.string().uuid()).min(1, "กรุณาเลือกโพสต์"),
  publish_at: z.string().min(1, "กรุณาระบุวันเวลาโพสต์"),
});

export function parseImageUrls(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parsePageIds(value: FormDataEntryValue | null) {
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
