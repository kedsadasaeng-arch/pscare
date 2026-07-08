import {
  publishPhotosPostToFacebook,
  publishTextPostToFacebook,
  publishVideoPostToFacebook,
} from "@/lib/facebook/publish";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PostStatus } from "@/types";

export type ClaimedQueueTarget = {
  target_id: string;
  post_id: string;
  user_id: string;
  page_id: string;
  attempt_count: number;
};

type QueueProcessResult = {
  claimedCount: number;
  processedCount: number;
  successCount: number;
  failedCount: number;
  claimed: ClaimedQueueTarget[];
};

function computeBackoffMinutes(attemptCountAfterClaim: number) {
  // attempt_count returned from RPC is the value *after* increment in the UPDATE.
  if (attemptCountAfterClaim <= 1) return 1;
  if (attemptCountAfterClaim === 2) return 5;
  return 15;
}

async function updateTargetAfterAttempt(input: {
  userId: string;
  targetId: string;
  status: PostStatus;
  facebookPostId: string | null;
  errorMessage: string | null;
  nextAttemptAt: string | null;
}) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("post_targets")
    .update({
      status: input.status,
      facebook_post_id: input.facebookPostId,
      error_message: input.errorMessage,
      published_at: input.status === "published" ? new Date().toISOString() : null,
      next_attempt_at: input.nextAttemptAt,
      locked_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", input.userId)
    .eq("id", input.targetId);

  if (error) {
    throw new Error(error.message);
  }
}

async function finalizePostIfDone(postId: string, userId: string) {
  const supabase = createAdminClient();

  const { data: targetRows, error: targetsError } = await supabase
    .from("post_targets")
    .select("status")
    .eq("post_id", postId)
    .eq("user_id", userId);

  if (targetsError) {
    throw new Error(targetsError.message);
  }

  const statuses = (targetRows ?? []).map((row) => row.status as PostStatus);
  if (statuses.length === 0) {
    return;
  }

  const terminal = statuses.every((s) => s === "published" || s === "failed");
  if (!terminal) {
    return;
  }

  const anySuccess = statuses.some((s) => s === "published");
  const nextStatus: PostStatus = anySuccess ? "published" : "failed";

  const { error: postError } = await supabase
    .from("posts")
    .update({
      status: nextStatus,
      publish_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", postId)
    .eq("user_id", userId);

  if (postError) {
    throw new Error(postError.message);
  }
}

async function fetchPostPayload(postId: string, userId: string) {
  const supabase = createAdminClient();

  const { data: post, error: postError } = await supabase
    .from("posts")
    .select("title, caption")
    .eq("id", postId)
    .eq("user_id", userId)
    .maybeSingle();

  if (postError) throw new Error(postError.message);
  if (!post) throw new Error("ไม่พบโพสต์");

  const { data: images, error: imageError } = await supabase
    .from("post_images")
    .select("url, sort_order")
    .eq("post_id", postId)
    .eq("user_id", userId);

  if (imageError) throw new Error(imageError.message);

  const { data: videos, error: videoError } = await supabase
    .from("post_videos")
    .select("url")
    .eq("post_id", postId)
    .eq("user_id", userId);

  if (videoError) throw new Error(videoError.message);

  const message = [post.title, post.caption].filter(Boolean).join("\n\n");
  const imageUrls = (images ?? [])
    .map((row) => ({ url: String(row.url ?? ""), sort: Number(row.sort_order ?? 0) }))
    .filter((row) => Boolean(row.url))
    .sort((a, b) => a.sort - b.sort)
    .map((row) => row.url);
  const videoUrl = videos?.[0]?.url ? String(videos[0].url) : null;

  return {
    message,
    imageUrls,
    videoUrl,
  };
}

async function publishOneTarget(claimed: ClaimedQueueTarget) {
  const supabase = createAdminClient();

  const { message, imageUrls, videoUrl } = await fetchPostPayload(claimed.post_id, claimed.user_id);

  const { data: page, error: pageError } = await supabase
    .from("facebook_pages")
    .select("facebook_page_id, access_token, is_active, token_status, page_name")
    .eq("id", claimed.page_id)
    .eq("user_id", claimed.user_id)
    .maybeSingle();

  if (pageError || !page) {
    const attempt = claimed.attempt_count;
    const nextAttemptAt =
      attempt < 3
        ? new Date(Date.now() + computeBackoffMinutes(attempt) * 60_000).toISOString()
        : null;

    await updateTargetAfterAttempt({
      userId: claimed.user_id,
      targetId: claimed.target_id,
      status: "failed",
      facebookPostId: null,
      errorMessage: "ไม่พบเพจ",
      nextAttemptAt,
    });
    return { ok: false as const };
  }

  if (!page.is_active || page.token_status !== "active") {
    const attempt = claimed.attempt_count;
    const nextAttemptAt =
      attempt < 3
        ? new Date(Date.now() + computeBackoffMinutes(attempt) * 60_000).toISOString()
        : null;

    await updateTargetAfterAttempt({
      userId: claimed.user_id,
      targetId: claimed.target_id,
      status: "failed",
      facebookPostId: null,
      errorMessage: `เพจ ${page.page_name} ไม่พร้อมโพสต์`,
      nextAttemptAt,
    });
    return { ok: false as const };
  }

  try {
    const result = await (videoUrl
      ? publishVideoPostToFacebook({
          pageId: page.facebook_page_id as string,
          accessToken: page.access_token as string,
          description: message,
          videoUrl,
        })
      : imageUrls.length > 0
        ? publishPhotosPostToFacebook({
            pageId: page.facebook_page_id as string,
            accessToken: page.access_token as string,
            message,
            imageUrls,
          })
        : publishTextPostToFacebook({
            pageId: page.facebook_page_id as string,
            accessToken: page.access_token as string,
            message,
          }));

    await updateTargetAfterAttempt({
      userId: claimed.user_id,
      targetId: claimed.target_id,
      status: "published",
      facebookPostId: result.id,
      errorMessage: null,
      nextAttemptAt: null,
    });

    return { ok: true as const };
  } catch (error) {
    const attempt = claimed.attempt_count;
    const nextAttemptAt =
      attempt < 3
        ? new Date(Date.now() + computeBackoffMinutes(attempt) * 60_000).toISOString()
        : null;

    const errorMessage = error instanceof Error ? error.message : "โพสต์ไม่สำเร็จ";
    await updateTargetAfterAttempt({
      userId: claimed.user_id,
      targetId: claimed.target_id,
      status: "failed",
      facebookPostId: null,
      errorMessage,
      nextAttemptAt,
    });

    return { ok: false as const };
  }
}

export async function processQueueBatch(batchSize = 25): Promise<QueueProcessResult> {
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc("claim_next_queue_targets", {
    batch_size: batchSize,
  });

  if (error) {
    throw new Error(error.message);
  }

  const claimed = (data ?? []) as ClaimedQueueTarget[];
  const affectedPosts = new Set<string>();

  let successCount = 0;
  let failedCount = 0;

  for (const item of claimed) {
    affectedPosts.add(`${item.user_id}:${item.post_id}`);
    const result = await publishOneTarget(item);
    if (result.ok) successCount += 1;
    else failedCount += 1;
  }

  for (const key of affectedPosts) {
    const [userId, postId] = key.split(":");
    if (!userId || !postId) continue;
    await finalizePostIfDone(postId, userId);
  }

  return {
    claimedCount: claimed.length,
    processedCount: claimed.length,
    successCount,
    failedCount,
    claimed,
  };
}

