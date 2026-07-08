"use server";

import { revalidatePath } from "next/cache";

import { hasPermission } from "@/lib/auth/rbac";
import { requireAuth } from "@/lib/auth/session";
import {
  cancelScheduledPost,
  publishPostNow,
} from "@/lib/services/post-publish.service";
import {
  bulkChangeGroup,
  bulkDeletePosts,
  bulkSchedulePosts,
  clonePost,
  createPost,
  deletePost,
  getPostById,
  updatePost,
} from "@/lib/services/posts.service";
import {
  bulkChangeGroupSchema,
  bulkDeletePostsSchema,
  bulkSchedulePostsSchema,
  parseImageUrls,
  parsePageIds,
  postFormSchema,
} from "@/lib/validations/post";

function parsePostFormData(formData: FormData) {
  const videoUrl = String(formData.get("video_url") ?? "").trim();

  return postFormSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    caption: String(formData.get("caption") ?? ""),
    destination_type: formData.get("destination_type"),
    group_id: (() => {
      const value = formData.get("group_id");
      return value ? String(value) : null;
    })(),
    page_ids: parsePageIds(formData.get("page_ids")),
    publish_type: formData.get("publish_type") ?? "now",
    publish_at: (() => {
      const value = formData.get("publish_at");
      return value ? String(value) : null;
    })(),
    image_urls: parseImageUrls(String(formData.get("image_urls") ?? "")),
    video_url: videoUrl || null,
    action: formData.get("action"),
  });
}

function assertCanPublish(role: Parameters<typeof hasPermission>[0]) {
  if (!hasPermission(role, "posts.publish")) {
    throw new Error("ไม่มีสิทธิ์โพสต์");
  }
}

function assertCanSchedule(role: Parameters<typeof hasPermission>[0]) {
  if (!hasPermission(role, "posts.schedule")) {
    throw new Error("ไม่มีสิทธิ์ตั้งเวลาโพสต์");
  }
}

export async function getPostForEditAction(postId: string) {
  const session = await requireAuth();

  try {
    const post = await getPostById(session.userId, postId);
    return { success: true as const, data: post };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "โหลดโพสต์ไม่สำเร็จ",
    };
  }
}

export async function createPostAction(formData: FormData) {
  const session = await requireAuth();
  const parsed = parsePostFormData(formData);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  if (parsed.data.action === "publish") {
    try {
      assertCanPublish(session.profile.role);
    } catch (error) {
      return {
        success: false as const,
        error: error instanceof Error ? error.message : "ไม่มีสิทธิ์โพสต์",
      };
    }
  }

  if (parsed.data.action === "schedule") {
    try {
      assertCanSchedule(session.profile.role);
    } catch (error) {
      return {
        success: false as const,
        error: error instanceof Error ? error.message : "ไม่มีสิทธิ์ตั้งเวลาโพสต์",
      };
    }
  }

  try {
    const post = await createPost(session.userId, parsed.data);

    if (parsed.data.action === "publish") {
      const result = await publishPostNow(session.userId, post.id);
      revalidatePath("/posts");
      return {
        success: true as const,
        message: `โพสต์สำเร็จ ${result.successCount} เพจ${result.failedCount > 0 ? `, ล้มเหลว ${result.failedCount} เพจ` : ""}`,
      };
    }

    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "สร้างโพสต์ไม่สำเร็จ",
    };
  }
}

export async function updatePostAction(postId: string, formData: FormData) {
  const session = await requireAuth();
  const parsed = parsePostFormData(formData);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  if (parsed.data.action === "publish") {
    try {
      assertCanPublish(session.profile.role);
    } catch (error) {
      return {
        success: false as const,
        error: error instanceof Error ? error.message : "ไม่มีสิทธิ์โพสต์",
      };
    }
  }

  if (parsed.data.action === "schedule") {
    try {
      assertCanSchedule(session.profile.role);
    } catch (error) {
      return {
        success: false as const,
        error: error instanceof Error ? error.message : "ไม่มีสิทธิ์ตั้งเวลาโพสต์",
      };
    }
  }

  try {
    await updatePost(session.userId, postId, parsed.data);

    if (parsed.data.action === "publish") {
      const result = await publishPostNow(session.userId, postId);
      revalidatePath("/posts");
      return {
        success: true as const,
        message: `โพสต์สำเร็จ ${result.successCount} เพจ${result.failedCount > 0 ? `, ล้มเหลว ${result.failedCount} เพจ` : ""}`,
      };
    }

    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "บันทึกไม่สำเร็จ",
    };
  }
}

export async function deletePostAction(postId: string) {
  const session = await requireAuth();

  try {
    await deletePost(session.userId, postId);
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ลบไม่สำเร็จ",
    };
  }
}

export async function clonePostAction(postId: string, mode: "clone" | "duplicate" = "clone") {
  const session = await requireAuth();

  try {
    await clonePost(session.userId, postId, mode);
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "คัดลอกไม่สำเร็จ",
    };
  }
}

export async function publishPostAction(postId: string) {
  const session = await requireAuth();

  try {
    assertCanPublish(session.profile.role);
    const result = await publishPostNow(session.userId, postId);
    revalidatePath("/posts");
    return {
      success: true as const,
      message: `โพสต์สำเร็จ ${result.successCount} เพจ${result.failedCount > 0 ? `, ล้มเหลว ${result.failedCount} เพจ` : ""}`,
    };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "โพสต์ไม่สำเร็จ",
    };
  }
}

export async function cancelPostAction(postId: string) {
  const session = await requireAuth();

  try {
    await cancelScheduledPost(session.userId, postId);
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ยกเลิกไม่สำเร็จ",
    };
  }
}

export async function bulkDeletePostsAction(formData: FormData) {
  const session = await requireAuth();
  const parsed = bulkDeletePostsSchema.safeParse({
    post_ids: parsePageIds(formData.get("post_ids")),
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await bulkDeletePosts(session.userId, parsed.data.post_ids);
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ลบไม่สำเร็จ",
    };
  }
}

export async function bulkPublishPostsAction(formData: FormData) {
  const session = await requireAuth();

  try {
    assertCanPublish(session.profile.role);
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ไม่มีสิทธิ์โพสต์",
    };
  }

  const postIds = parsePageIds(formData.get("post_ids"));

  if (postIds.length === 0) {
    return { success: false as const, error: "กรุณาเลือกโพสต์" };
  }

  let successCount = 0;
  let failedCount = 0;

  for (const postId of postIds) {
    try {
      const result = await publishPostNow(session.userId, postId);
      if (result.failedCount === 0) {
        successCount += 1;
      } else {
        failedCount += 1;
      }
    } catch {
      failedCount += 1;
    }
  }

  revalidatePath("/posts");

  return {
    success: true as const,
    message: `โพสต์สำเร็จ ${successCount} รายการ${failedCount > 0 ? `, ล้มเหลว ${failedCount} รายการ` : ""}`,
  };
}

export async function bulkSchedulePostsAction(formData: FormData) {
  const session = await requireAuth();

  try {
    assertCanSchedule(session.profile.role);
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ไม่มีสิทธิ์ตั้งเวลาโพสต์",
    };
  }

  const parsed = bulkSchedulePostsSchema.safeParse({
    post_ids: parsePageIds(formData.get("post_ids")),
    publish_at: String(formData.get("publish_at") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await bulkSchedulePosts(session.userId, parsed.data.post_ids, parsed.data.publish_at);
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "ตั้งเวลาไม่สำเร็จ",
    };
  }
}

export async function bulkChangeGroupAction(formData: FormData) {
  const session = await requireAuth();
  const parsed = bulkChangeGroupSchema.safeParse({
    post_ids: parsePageIds(formData.get("post_ids")),
    group_id: String(formData.get("group_id") ?? ""),
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง",
    };
  }

  try {
    await bulkChangeGroup(session.userId, parsed.data.post_ids, parsed.data.group_id);
    revalidatePath("/posts");
    return { success: true as const };
  } catch (error) {
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "เปลี่ยนกลุ่มไม่สำเร็จ",
    };
  }
}
