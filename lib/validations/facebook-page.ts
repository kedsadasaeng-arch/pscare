import { z } from "zod";

export const updateFacebookPageSchema = z.object({
  is_active: z.boolean(),
  notes: z.string().max(500, "หมายเหตุยาวเกินไป").optional().default(""),
  default_group_id: z.string().uuid().nullable().optional(),
});

export type UpdateFacebookPageInput = z.infer<typeof updateFacebookPageSchema>;
