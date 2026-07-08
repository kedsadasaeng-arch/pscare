import { z } from "zod";

export const templateCategorySchema = z.enum([
  "general",
  "nursing",
  "elderly",
  "health",
  "promotion",
]);

export const templateFormSchema = z.object({
  name: z.string().trim().min(1, "กรุณาระบุชื่อเทมเพลต").max(100, "ชื่อยาวเกินไป"),
  category: templateCategorySchema,
  title: z.string().trim().min(1, "กรุณาระบุหัวข้อ").max(200, "หัวข้อยาวเกินไป"),
  caption: z.string().max(63206, "เนื้อหายาวเกินไป").default(""),
  image_urls: z.array(z.string().url("URL รูปไม่ถูกต้อง")).max(10).default([]),
  video_url: z.union([z.string().url("URL วิดีโอไม่ถูกต้อง"), z.literal(""), z.null()]).optional(),
  is_active: z.boolean().default(true),
});

export type TemplateFormInput = z.infer<typeof templateFormSchema>;

export function parseImageUrls(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}
