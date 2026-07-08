export type PageGroupRecord = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PageGroupPageSummary = {
  id: string;
  page_name: string;
  picture_url: string | null;
  facebook_page_id: string;
  is_active: boolean;
};

export type PageGroupWithPages = PageGroupRecord & {
  page_count: number;
  pages: PageGroupPageSummary[];
};

export type PageGroupMembership = {
  id: string;
  name: string;
  color: string;
};

export type PageGroupsByPageId = Record<string, PageGroupMembership[]>;
