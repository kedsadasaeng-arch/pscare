import type {
  ContentTemplateListItem,
  TemplatesStats,
} from "@/lib/templates/types";
import type { TemplateFormInput } from "@/lib/validations/template";
import { createClient } from "@/lib/supabase/server";

type RawTemplateRow = {
  id: string;
  user_id: string;
  name: string;
  category: ContentTemplateListItem["category"];
  title: string;
  caption: string;
  image_urls: string[];
  video_url: string | null;
  is_active: boolean;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  creator: { full_name: string | null } | null;
};

function mapTemplateRow(row: RawTemplateRow): ContentTemplateListItem {
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    category: row.category,
    title: row.title,
    caption: row.caption,
    image_urls: row.image_urls ?? [],
    video_url: row.video_url,
    is_active: row.is_active,
    created_by: row.created_by,
    updated_by: row.updated_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    creator_name: row.creator?.full_name ?? null,
  };
}

export function computeTemplatesStats(templates: ContentTemplateListItem[]): TemplatesStats {
  const byCategory: TemplatesStats["byCategory"] = {
    general: 0,
    nursing: 0,
    elderly: 0,
    health: 0,
    promotion: 0,
  };

  for (const template of templates) {
    byCategory[template.category] += 1;
  }

  return {
    total: templates.length,
    active: templates.filter((template) => template.is_active).length,
    byCategory,
  };
}

export async function getTemplatesForUser(userId: string, activeOnly = false) {
  const supabase = await createClient();

  let query = supabase
    .from("content_templates")
    .select(
      `
      *,
      creator:created_by ( full_name )
    `,
    )
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as RawTemplateRow[]).map(mapTemplateRow);
}

export async function getTemplateById(userId: string, templateId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("content_templates")
    .select(
      `
      *,
      creator:created_by ( full_name )
    `,
    )
    .eq("user_id", userId)
    .eq("id", templateId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapTemplateRow(data as RawTemplateRow);
}

export async function createTemplate(userId: string, input: TemplateFormInput) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("content_templates")
    .insert({
      user_id: userId,
      name: input.name.trim(),
      category: input.category,
      title: input.title.trim(),
      caption: input.caption,
      image_urls: input.image_urls,
      video_url: input.video_url || null,
      is_active: input.is_active,
      created_by: userId,
      updated_by: userId,
    })
    .select(
      `
      *,
      creator:created_by ( full_name )
    `,
    )
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("มีเทมเพลตชื่อนี้อยู่แล้ว");
    }

    throw new Error(error.message);
  }

  return mapTemplateRow(data as RawTemplateRow);
}

export async function updateTemplate(
  userId: string,
  templateId: string,
  input: TemplateFormInput,
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("content_templates")
    .update({
      name: input.name.trim(),
      category: input.category,
      title: input.title.trim(),
      caption: input.caption,
      image_urls: input.image_urls,
      video_url: input.video_url || null,
      is_active: input.is_active,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", templateId)
    .select(
      `
      *,
      creator:created_by ( full_name )
    `,
    )
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("มีเทมเพลตชื่อนี้อยู่แล้ว");
    }

    throw new Error(error.message);
  }

  return mapTemplateRow(data as RawTemplateRow);
}

export async function deleteTemplate(userId: string, templateId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("content_templates")
    .delete()
    .eq("user_id", userId)
    .eq("id", templateId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function cloneTemplate(userId: string, templateId: string) {
  const existing = await getTemplateById(userId, templateId);

  if (!existing) {
    throw new Error("ไม่พบเทมเพลต");
  }

  return createTemplate(userId, {
    name: `${existing.name} (Copy)`,
    category: existing.category,
    title: existing.title,
    caption: existing.caption,
    image_urls: existing.image_urls,
    video_url: existing.video_url,
    is_active: existing.is_active,
  });
}

export async function seedExampleTemplates(userId: string) {
  const existing = await getTemplatesForUser(userId);

  if (existing.length > 0) {
    return { created: 0 };
  }

  const { TEMPLATE_EXAMPLES } = await import("@/lib/templates/constants");

  for (const example of TEMPLATE_EXAMPLES) {
    await createTemplate(userId, {
      name: example.name,
      category: example.category,
      title: example.title,
      caption: example.caption,
      image_urls: [],
      video_url: null,
      is_active: true,
    });
  }

  return { created: TEMPLATE_EXAMPLES.length };
}
