import { createClient } from "@/lib/supabase/server";
import type { PostStatus } from "@/types";

export type PublishLogItem = {
  id: string; // target id
  user_id: string;
  post_id: string;
  page_id: string;
  status: PostStatus;
  facebook_post_id: string | null;
  error_message: string | null;
  published_at: string | null;
  attempt_count: number;
  next_attempt_at: string | null;
  updated_at: string;
  created_at: string;

  post_title: string;
  page_name: string;
  page_picture_url: string | null;
  facebook_page_id: string;
};

type RawLogRow = {
  id: string;
  user_id: string;
  post_id: string;
  page_id: string;
  status: PostStatus;
  facebook_post_id: string | null;
  error_message: string | null;
  published_at: string | null;
  attempt_count: number | null;
  next_attempt_at: string | null;
  updated_at: string;
  created_at: string;
  posts: { title: string } | null;
  facebook_pages: {
    page_name: string;
    picture_url: string | null;
    facebook_page_id: string;
  } | null;
};

function mapRow(row: RawLogRow): PublishLogItem | null {
  if (!row.posts || !row.facebook_pages) {
    return null;
  }

  return {
    id: row.id,
    user_id: row.user_id,
    post_id: row.post_id,
    page_id: row.page_id,
    status: row.status,
    facebook_post_id: row.facebook_post_id,
    error_message: row.error_message,
    published_at: row.published_at,
    attempt_count: row.attempt_count ?? 0,
    next_attempt_at: row.next_attempt_at,
    updated_at: row.updated_at,
    created_at: row.created_at,
    post_title: row.posts.title,
    page_name: row.facebook_pages.page_name,
    page_picture_url: row.facebook_pages.picture_url,
    facebook_page_id: row.facebook_pages.facebook_page_id,
  };
}

export async function getPublishLogsForUser(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("post_targets")
    .select(
      `
      *,
      posts ( title ),
      facebook_pages ( page_name, picture_url, facebook_page_id )
    `,
    )
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .limit(2000);

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as unknown as RawLogRow[])
    .map(mapRow)
    .filter((item): item is NonNullable<typeof item> => item !== null);
}

