import type { PostStatus, PublishType } from "@/types";

export type PostDestinationType = "group" | "manual";

export type PostAction = "draft" | "publish" | "schedule";

export type PostRecord = {
  id: string;
  user_id: string;
  title: string;
  caption: string;
  destination_type: PostDestinationType;
  group_id: string | null;
  publish_type: PublishType;
  publish_at: string | null;
  status: PostStatus;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
};

export type PostTargetRecord = {
  id: string;
  post_id: string;
  page_id: string;
  user_id: string;
  status: PostStatus;
  facebook_post_id: string | null;
  error_message: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PostImageRecord = {
  id: string;
  post_id: string;
  user_id: string;
  url: string;
  sort_order: number;
  created_at: string;
};

export type PostVideoRecord = {
  id: string;
  post_id: string;
  user_id: string;
  url: string;
  created_at: string;
};

export type PostTargetSummary = {
  id: string;
  page_id: string;
  page_name: string;
  picture_url: string | null;
  facebook_page_id: string;
  status: PostStatus;
  facebook_post_id: string | null;
  error_message: string | null;
  published_at: string | null;
};

export type PostWithDetails = PostRecord & {
  group_name: string | null;
  group_color: string | null;
  creator_name: string | null;
  updater_name: string | null;
  target_count: number;
  image_count: number;
  has_video: boolean;
  targets: PostTargetSummary[];
  images: PostImageRecord[];
  video: PostVideoRecord | null;
  page_ids: string[];
};

export type PostListItem = PostRecord & {
  group_name: string | null;
  group_color: string | null;
  creator_name: string | null;
  target_count: number;
  image_count: number;
  has_video: boolean;
};

export type PostsStats = {
  total: number;
  draft: number;
  scheduled: number;
  published: number;
  failed: number;
};
