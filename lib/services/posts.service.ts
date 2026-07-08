import type {
  PostListItem,
  PostRecord,
  PostWithDetails,
  PostsStats,
} from "@/lib/posts/types";
import { getPageGroupById } from "@/lib/services/page-groups.service";
import type { PostFormInput } from "@/lib/validations/post";
import { createClient } from "@/lib/supabase/server";
import type { PostStatus, PublishType } from "@/types";

type RawPostRow = PostRecord & {
  page_groups: { name: string; color: string } | null;
  creator: { full_name: string | null } | null;
  updater: { full_name: string | null } | null;
  post_targets: Array<{ count: number }> | null;
  post_images: Array<{ count: number }> | null;
  post_videos: Array<{ count: number }> | null;
};

type RawPostDetailRow = PostRecord & {
  page_groups: { name: string; color: string } | null;
  creator: { full_name: string | null } | null;
  updater: { full_name: string | null } | null;
  post_targets: Array<{
    id: string;
    page_id: string;
    status: PostStatus;
    facebook_post_id: string | null;
    error_message: string | null;
    published_at: string | null;
    facebook_pages: {
      page_name: string;
      picture_url: string | null;
      facebook_page_id: string;
    } | null;
  }> | null;
  post_images: Array<{
    id: string;
    url: string;
    sort_order: number;
    created_at: string;
  }> | null;
  post_videos: Array<{
    id: string;
    url: string;
    created_at: string;
  }> | null;
};

function mapListRow(row: RawPostRow): PostListItem {
  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    caption: row.caption,
    destination_type: row.destination_type,
    group_id: row.group_id,
    publish_type: row.publish_type,
    publish_at: row.publish_at,
    status: row.status,
    created_by: row.created_by,
    updated_by: row.updated_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    group_name: row.page_groups?.name ?? null,
    group_color: row.page_groups?.color ?? null,
    creator_name: row.creator?.full_name ?? null,
    target_count: row.post_targets?.[0]?.count ?? 0,
    image_count: row.post_images?.[0]?.count ?? 0,
    has_video: (row.post_videos?.[0]?.count ?? 0) > 0,
  };
}

function mapDetailRow(row: RawPostDetailRow): PostWithDetails {
  const targets = (row.post_targets ?? [])
    .map((target) => {
      const page = target.facebook_pages;

      if (!page) {
        return null;
      }

      return {
        id: target.id,
        page_id: target.page_id,
        page_name: page.page_name,
        picture_url: page.picture_url,
        facebook_page_id: page.facebook_page_id,
        status: target.status,
        facebook_post_id: target.facebook_post_id,
        error_message: target.error_message,
        published_at: target.published_at,
      };
    })
    .filter((target): target is NonNullable<typeof target> => target !== null);

  const images = (row.post_images ?? []).map((image) => ({
    id: image.id,
    post_id: row.id,
    user_id: row.user_id,
    url: image.url,
    sort_order: image.sort_order,
    created_at: image.created_at,
  }));

  const video = row.post_videos?.[0]
    ? {
        id: row.post_videos[0].id,
        post_id: row.id,
        user_id: row.user_id,
        url: row.post_videos[0].url,
        created_at: row.post_videos[0].created_at,
      }
    : null;

  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    caption: row.caption,
    destination_type: row.destination_type,
    group_id: row.group_id,
    publish_type: row.publish_type,
    publish_at: row.publish_at,
    status: row.status,
    created_by: row.created_by,
    updated_by: row.updated_by,
    created_at: row.created_at,
    updated_at: row.updated_at,
    group_name: row.page_groups?.name ?? null,
    group_color: row.page_groups?.color ?? null,
    creator_name: row.creator?.full_name ?? null,
    updater_name: row.updater?.full_name ?? null,
    target_count: targets.length,
    image_count: images.length,
    has_video: Boolean(video),
    targets,
    images,
    video,
    page_ids: targets.map((target) => target.page_id),
  };
}

export function computePostsStats(posts: PostListItem[]): PostsStats {
  return {
    total: posts.length,
    draft: posts.filter((post) => post.status === "draft").length,
    scheduled: posts.filter((post) => post.status === "scheduled").length,
    published: posts.filter((post) => post.status === "published").length,
    failed: posts.filter((post) => post.status === "failed").length,
  };
}

async function resolveTargetPageIds(
  userId: string,
  input: Pick<PostFormInput, "destination_type" | "group_id" | "page_ids">,
) {
  if (input.destination_type === "group") {
    if (!input.group_id) {
      throw new Error("กรุณาเลือกกลุ่มเพจ");
    }

    const group = await getPageGroupById(userId, input.group_id);

    if (!group) {
      throw new Error("ไม่พบกลุ่มเพจ");
    }

    const pageIds = group.pages.filter((page) => page.is_active).map((page) => page.id);

    if (pageIds.length === 0) {
      throw new Error("กลุ่มนี้ไม่มีเพจที่เปิดใช้งาน");
    }

    return pageIds;
  }

  if (input.page_ids.length === 0) {
    throw new Error("กรุณาเลือกเพจอย่างน้อย 1 เพจ");
  }

  const supabase = await createClient();
  const { data: pages, error } = await supabase
    .from("facebook_pages")
    .select("id")
    .eq("user_id", userId)
    .eq("is_active", true)
    .in("id", input.page_ids);

  if (error) {
    throw new Error(error.message);
  }

  const validIds = new Set((pages ?? []).map((page) => page.id as string));
  const invalidIds = input.page_ids.filter((pageId) => !validIds.has(pageId));

  if (invalidIds.length > 0) {
    throw new Error("พบเพจที่ไม่ถูกต้องในรายการที่เลือก");
  }

  return input.page_ids;
}

async function syncPostTargets(userId: string, postId: string, pageIds: string[]) {
  const supabase = await createClient();

  const { data: existingTargets, error: existingError } = await supabase
    .from("post_targets")
    .select("id, page_id")
    .eq("post_id", postId)
    .eq("user_id", userId);

  if (existingError) {
    throw new Error(existingError.message);
  }

  const existingPageIds = new Set((existingTargets ?? []).map((item) => item.page_id as string));
  const nextPageIds = new Set(pageIds);

  const toRemove = (existingTargets ?? [])
    .filter((item) => !nextPageIds.has(item.page_id as string))
    .map((item) => item.id as string);

  const toAdd = pageIds.filter((pageId) => !existingPageIds.has(pageId));

  if (toRemove.length > 0) {
    const { error } = await supabase.from("post_targets").delete().in("id", toRemove);

    if (error) {
      throw new Error(error.message);
    }
  }

  if (toAdd.length > 0) {
    const { error } = await supabase.from("post_targets").insert(
      toAdd.map((pageId) => ({
        post_id: postId,
        page_id: pageId,
        user_id: userId,
        status: "draft" as PostStatus,
      })),
    );

    if (error) {
      throw new Error(error.message);
    }
  }
}

async function syncPostMedia(
  userId: string,
  postId: string,
  imageUrls: string[],
  videoUrl: string | null | undefined,
) {
  const supabase = await createClient();

  await supabase.from("post_images").delete().eq("post_id", postId).eq("user_id", userId);
  await supabase.from("post_videos").delete().eq("post_id", postId).eq("user_id", userId);

  if (imageUrls.length > 0) {
    const { error } = await supabase.from("post_images").insert(
      imageUrls.map((url, index) => ({
        post_id: postId,
        user_id: userId,
        url,
        sort_order: index,
      })),
    );

    if (error) {
      throw new Error(error.message);
    }
  }

  if (videoUrl) {
    const { error } = await supabase.from("post_videos").insert({
      post_id: postId,
      user_id: userId,
      url: videoUrl,
    });

    if (error) {
      throw new Error(error.message);
    }
  }
}

function resolvePostStatus(input: PostFormInput): {
  status: PostStatus;
  publish_at: string | null;
  publish_type: PublishType;
} {
  if (input.action === "draft") {
    return {
      status: "draft",
      publish_at: input.publish_at ?? null,
      publish_type: input.publish_type,
    };
  }

  if (input.action === "schedule") {
    return {
      status: "scheduled",
      publish_at: input.publish_at ?? null,
      publish_type: "schedule",
    };
  }

  return {
    status: "draft",
    publish_at: null,
    publish_type: "now",
  };
}

export async function getPostsForUser(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      `
      *,
      page_groups ( name, color ),
      creator:created_by ( full_name ),
      updater:updated_by ( full_name ),
      post_targets ( count ),
      post_images ( count ),
      post_videos ( count )
    `,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as RawPostRow[]).map(mapListRow);
}

export async function getPostById(userId: string, postId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      `
      *,
      page_groups ( name, color ),
      creator:created_by ( full_name ),
      updater:updated_by ( full_name ),
      post_targets (
        id,
        page_id,
        status,
        facebook_post_id,
        error_message,
        published_at,
        facebook_pages (
          page_name,
          picture_url,
          facebook_page_id
        )
      ),
      post_images (
        id,
        url,
        sort_order,
        created_at
      ),
      post_videos (
        id,
        url,
        created_at
      )
    `,
    )
    .eq("user_id", userId)
    .eq("id", postId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapDetailRow(data as RawPostDetailRow);
}

export async function createPost(userId: string, input: PostFormInput) {
  const pageIds = await resolveTargetPageIds(userId, input);
  const statusPayload = resolvePostStatus(input);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .insert({
      user_id: userId,
      title: input.title.trim(),
      caption: input.caption,
      destination_type: input.destination_type,
      group_id: input.destination_type === "group" ? input.group_id : null,
      publish_type: statusPayload.publish_type,
      publish_at: statusPayload.publish_at,
      status: statusPayload.status,
      created_by: userId,
      updated_by: userId,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "สร้างโพสต์ไม่สำเร็จ");
  }

  const postId = data.id as string;

  await syncPostTargets(userId, postId, pageIds);
  await syncPostMedia(userId, postId, input.image_urls, input.video_url || null);

  const post = await getPostById(userId, postId);

  if (!post) {
    throw new Error("สร้างโพสต์ไม่สำเร็จ");
  }

  return post;
}

export async function updatePost(userId: string, postId: string, input: PostFormInput) {
  const existing = await getPostById(userId, postId);

  if (!existing) {
    throw new Error("ไม่พบโพสต์");
  }

  if (existing.status === "publishing" || existing.status === "published") {
    throw new Error("ไม่สามารถแก้ไขโพสต์ในสถานะนี้ได้");
  }

  const pageIds = await resolveTargetPageIds(userId, input);
  const statusPayload = resolvePostStatus(input);
  const supabase = await createClient();

  const { error } = await supabase
    .from("posts")
    .update({
      title: input.title.trim(),
      caption: input.caption,
      destination_type: input.destination_type,
      group_id: input.destination_type === "group" ? input.group_id : null,
      publish_type: statusPayload.publish_type,
      publish_at: statusPayload.publish_at,
      status: statusPayload.status,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", postId);

  if (error) {
    throw new Error(error.message);
  }

  await syncPostTargets(userId, postId, pageIds);
  await syncPostMedia(userId, postId, input.image_urls, input.video_url || null);

  const post = await getPostById(userId, postId);

  if (!post) {
    throw new Error("บันทึกโพสต์ไม่สำเร็จ");
  }

  return post;
}

export async function deletePost(userId: string, postId: string) {
  const existing = await getPostById(userId, postId);

  if (!existing) {
    throw new Error("ไม่พบโพสต์");
  }

  if (existing.status === "publishing") {
    throw new Error("ไม่สามารถลบโพสต์ที่กำลังโพสต์อยู่");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("user_id", userId).eq("id", postId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function clonePost(userId: string, postId: string, mode: "clone" | "duplicate" = "clone") {
  const existing = await getPostById(userId, postId);

  if (!existing) {
    throw new Error("ไม่พบโพสต์");
  }

  const suffix = mode === "duplicate" ? " (Duplicate)" : " (Copy)";

  return createPost(userId, {
    title: `${existing.title}${suffix}`,
    caption: existing.caption,
    destination_type: existing.destination_type,
    group_id: existing.group_id,
    page_ids: existing.page_ids,
    publish_type: "now",
    publish_at: null,
    image_urls: existing.images.map((image) => image.url),
    video_url: existing.video?.url ?? null,
    action: "draft",
  });
}

export async function updatePostStatus(
  userId: string,
  postId: string,
  status: PostStatus,
  extra?: {
    publish_at?: string | null;
    publish_type?: PublishType;
  },
) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("posts")
    .update({
      status,
      publish_at: extra?.publish_at,
      publish_type: extra?.publish_type,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", postId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function bulkDeletePosts(userId: string, postIds: string[]) {
  const supabase = await createClient();

  const { data: posts, error: fetchError } = await supabase
    .from("posts")
    .select("id, status")
    .eq("user_id", userId)
    .in("id", postIds);

  if (fetchError) {
    throw new Error(fetchError.message);
  }

  const publishing = (posts ?? []).filter((post) => post.status === "publishing");

  if (publishing.length > 0) {
    throw new Error("ไม่สามารถลบโพสต์ที่กำลังโพสต์อยู่");
  }

  const { error } = await supabase.from("posts").delete().eq("user_id", userId).in("id", postIds);

  if (error) {
    throw new Error(error.message);
  }
}

export async function bulkChangeGroup(userId: string, postIds: string[], groupId: string) {
  const group = await getPageGroupById(userId, groupId);

  if (!group) {
    throw new Error("ไม่พบกลุ่มเพจ");
  }

  const supabase = await createClient();

  const { data: posts, error: fetchError } = await supabase
    .from("posts")
    .select("id, status")
    .eq("user_id", userId)
    .in("id", postIds);

  if (fetchError) {
    throw new Error(fetchError.message);
  }

  const locked = (posts ?? []).filter(
    (post) => post.status === "publishing" || post.status === "published",
  );

  if (locked.length > 0) {
    throw new Error("เปลี่ยนกลุ่มได้เฉพาะ Draft / Scheduled / Failed");
  }

  for (const post of posts ?? []) {
    await supabase
      .from("posts")
      .update({
        destination_type: "group",
        group_id: groupId,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", post.id as string);

    const pageIds = group.pages.filter((page) => page.is_active).map((page) => page.id);
    await syncPostTargets(userId, post.id as string, pageIds);
  }
}

export async function bulkSchedulePosts(userId: string, postIds: string[], publishAt: string) {
  const publishDate = new Date(publishAt);

  if (Number.isNaN(publishDate.getTime()) || publishDate.getTime() <= Date.now()) {
    throw new Error("วันเวลาโพสต์ต้องอยู่ในอนาคต");
  }

  for (const postId of postIds) {
    await updatePostStatus(userId, postId, "scheduled", {
      publish_at: publishDate.toISOString(),
      publish_type: "schedule",
    });
  }
}
