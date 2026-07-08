import { z } from "zod";

const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "รูปแบบสีไม่ถูกต้อง (เช่น #3b82f6)");

export const pageGroupSchema = z.object({
  name: z.string().trim().min(1, "กรุณาระบุชื่อกลุ่ม").max(100, "ชื่อกลุ่มยาวเกินไป"),
  description: z.string().max(500, "คำอธิบายยาวเกินไป").optional().default(""),
  color: hexColorSchema,
  is_active: z.boolean().default(true),
  page_ids: z.array(z.string().uuid()).default([]),
});

export type PageGroupInput = z.infer<typeof pageGroupSchema>;

export const GROUP_COLOR_PRESETS = [
  "#3b82f6",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#64748b",
] as const;
