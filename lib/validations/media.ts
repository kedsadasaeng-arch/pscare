import { z } from "zod";

import { MEDIA_FOLDERS } from "@/lib/media/constants";

export const registerMediaSchema = z.object({
  name: z.string().trim().min(1, "กรุณาระบุชื่อไฟล์").max(255),
  folder: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .default("general")
    .refine((value) => /^[a-z0-9-_]+$/.test(value), "ชื่อโฟลเดอร์ไม่ถูกต้อง"),
  mime_type: z.string().min(1),
  file_size: z.number().int().positive(),
  storage_bucket: z.enum(["images", "videos"]),
  storage_path: z.string().min(1),
  public_url: z.string().url(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  duration_seconds: z.number().int().positive().nullable().optional(),
});

export type RegisterMediaInput = z.infer<typeof registerMediaSchema>;

export const updateMediaSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  folder: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .refine((value) => /^[a-z0-9-_]+$/.test(value), "ชื่อโฟลเดอร์ไม่ถูกต้อง")
    .optional(),
});

export type UpdateMediaInput = z.infer<typeof updateMediaSchema>;

export const mediaFolderSchema = z.enum(MEDIA_FOLDERS);
