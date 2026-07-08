export type TemplateCategory = "general" | "nursing" | "elderly" | "health" | "promotion";

export type ContentTemplateRecord = {
  id: string;
  user_id: string;
  name: string;
  category: TemplateCategory;
  title: string;
  caption: string;
  image_urls: string[];
  video_url: string | null;
  is_active: boolean;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
};

export type ContentTemplateListItem = ContentTemplateRecord & {
  creator_name: string | null;
};

export type TemplatesStats = {
  total: number;
  active: number;
  byCategory: Record<TemplateCategory, number>;
};
