import type { TokenStatus } from "@/types";

export type FacebookTokenResponse = {
  access_token: string;
  token_type?: string;
  expires_in?: number;
};

export type FacebookUser = {
  id: string;
  name: string;
};

export type FacebookPage = {
  id: string;
  name: string;
  category?: string;
  fan_count?: number;
  access_token: string;
  picture?: {
    data?: {
      url?: string;
    };
  };
};

export type FacebookPagesResponse = {
  data: FacebookPage[];
  paging?: {
    next?: string;
  };
};

export type FacebookBusiness = {
  id: string;
  name?: string;
};

export type FacebookBusinessesResponse = {
  data: FacebookBusiness[];
  paging?: {
    next?: string;
  };
};

export type FacebookOwnedPagesResponse = {
  data: Array<{
    id: string;
    name?: string;
  }>;
  paging?: {
    next?: string;
  };
};

export type FacebookGraphError = {
  error: {
    message: string;
    type: string;
    code: number;
    error_subcode?: number;
    fbtrace_id?: string;
  };
};

export type FacebookConnectionRecord = {
  id: string;
  user_id: string;
  facebook_user_id: string;
  facebook_user_name: string | null;
  token_expires_at: string | null;
  token_status: TokenStatus;
  connected_at: string;
  updated_at: string;
};

export type FacebookPageRecord = {
  id: string;
  connection_id: string;
  user_id: string;
  facebook_page_id: string;
  page_name: string;
  category: string | null;
  picture_url: string | null;
  fan_count: number | null;
  token_status: TokenStatus;
  is_active: boolean;
  is_new: boolean;
  notes: string | null;
  default_group_id: string | null;
  connected_at: string;
  updated_at: string;
};
