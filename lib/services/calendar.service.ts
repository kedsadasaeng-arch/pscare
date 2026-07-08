import { createClient } from "@/lib/supabase/server";
import type { PostStatus } from "@/types";

export type CalendarPostItem = {
  id: string;
  title: string;
  status: PostStatus;
  publish_at: string;
  updated_at: string;
};

export async function getCalendarPostsForRange(userId: string, startIso: string, endIso: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .select("id,title,status,publish_at,updated_at")
    .eq("user_id", userId)
    .not("publish_at", "is", null)
    .gte("publish_at", startIso)
    .lt("publish_at", endIso)
    .order("publish_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as unknown as CalendarPostItem[];
}

