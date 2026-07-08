import {
  publishPhotosPostToFacebook,
  publishTextPostToFacebook,
  publishVideoPostToFacebook,
} from "@/lib/facebook/publish";
import { getPostById, updatePostStatus } from "@/lib/services/posts.service";
import { createClient } from "@/lib/supabase/server";
import type { PostStatus } from "@/types";

type PublishResult = {
  successCount: number;
  failedCount: number;
};

export async function publishPostNow(userId: string, postId: string): Promise<PublishResult> {
  const post = await getPostById(userId, postId);

  if (!post) {
    throw new Error("ไม่พบโพสต์");
  }

  if (post.status !== "draft" && post.status !== "failed" && post.status !== "scheduled") {
    throw new Error("โพสต์นี้ไม่สามารถโพสต์ได้ในสถานะปัจจุบัน");
  }

  if (post.targets.length === 0) {
    throw new Error("ไม่มีเพจปลายทาง");
  }

  const supabase = await createClient();
  const message = [post.title, post.caption].filter(Boolean).join("\n\n");
  const imageUrls = post.images.map((image) => image.url).filter(Boolean);
  const videoUrl = post.video?.url ?? null;

  await updatePostStatus(userId, postId, "publishing");

  let successCount = 0;
  let failedCount = 0;

  for (const target of post.targets) {
    const { data: page, error: pageError } = await supabase
      .from("facebook_pages")
      .select("facebook_page_id, access_token, is_active, token_status, page_name")
      .eq("id", target.page_id)
      .eq("user_id", userId)
      .single();

    if (pageError || !page) {
      failedCount += 1;
      await updateTargetStatus(userId, target.id, "failed", null, "ไม่พบเพจ");
      continue;
    }

    if (!page.is_active || page.token_status !== "active") {
      failedCount += 1;
      await updateTargetStatus(
        userId,
        target.id,
        "failed",
        null,
        `เพจ ${page.page_name} ไม่พร้อมโพสต์`,
      );
      continue;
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

      successCount += 1;
      await updateTargetStatus(userId, target.id, "published", result.id, null);
    } catch (error) {
      failedCount += 1;
      const errorMessage = error instanceof Error ? error.message : "โพสต์ไม่สำเร็จ";
      await updateTargetStatus(userId, target.id, "failed", null, errorMessage);
    }
  }

  const finalStatus: PostStatus =
    failedCount === 0 ? "published" : successCount === 0 ? "failed" : "published";

  await updatePostStatus(userId, postId, finalStatus, {
    publish_at: new Date().toISOString(),
  });

  return { successCount, failedCount };
}

async function updateTargetStatus(
  userId: string,
  targetId: string,
  status: PostStatus,
  facebookPostId: string | null,
  errorMessage: string | null,
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("post_targets")
    .update({
      status,
      facebook_post_id: facebookPostId,
      error_message: errorMessage,
      published_at: status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", targetId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function schedulePost(userId: string, postId: string, publishAt: string) {
  const publishDate = new Date(publishAt);

  if (Number.isNaN(publishDate.getTime())) {
    throw new Error("รูปแบบวันเวลาไม่ถูกต้อง");
  }

  if (publishDate.getTime() <= Date.now()) {
    throw new Error("วันเวลาโพสต์ต้องอยู่ในอนาคต");
  }

  const post = await getPostById(userId, postId);

  if (!post) {
    throw new Error("ไม่พบโพสต์");
  }

  if (!canScheduleStatuses(post.status)) {
    throw new Error("โพสต์นี้ไม่สามารถตั้งเวลาได้");
  }

  await updatePostStatus(userId, postId, "scheduled", {
    publish_at: publishDate.toISOString(),
    publish_type: "schedule",
  });
}

function canScheduleStatuses(status: PostStatus) {
  return status === "draft" || status === "failed";
}

export async function cancelScheduledPost(userId: string, postId: string) {
  const post = await getPostById(userId, postId);

  if (!post) {
    throw new Error("ไม่พบโพสต์");
  }

  if (post.status !== "scheduled") {
    throw new Error("ยกเลิกได้เฉพาะโพสต์ที่ตั้งเวลาไว้");
  }

  await updatePostStatus(userId, postId, "cancelled");
}
