import { createAdminClient } from "@/lib/supabase/admin";

export type ClaimedScheduledPost = {
  post_id: string;
  user_id: string;
};

export async function claimDueScheduledPosts(batchSize = 25): Promise<ClaimedScheduledPost[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc("claim_due_scheduled_posts", {
    batch_size: batchSize,
  });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as ClaimedScheduledPost[];
}

