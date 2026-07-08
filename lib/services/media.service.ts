import { getFileTypeForMimeType } from "@/lib/media/constants";
import type {
  MediaFolderSummary,
  MediaRecord,
  MediaStats,
} from "@/lib/media/types";
import type { RegisterMediaInput, UpdateMediaInput } from "@/lib/validations/media";
import { createClient } from "@/lib/supabase/server";

export function computeMediaStats(items: MediaRecord[]): MediaStats {
  return {
    total: items.length,
    images: items.filter((item) => item.file_type === "image").length,
    videos: items.filter((item) => item.file_type === "video").length,
    totalSize: items.reduce((sum, item) => sum + item.file_size, 0),
  };
}

export function computeMediaFolders(items: MediaRecord[]): MediaFolderSummary[] {
  const folderMap = new Map<string, number>();

  for (const item of items) {
    folderMap.set(item.folder, (folderMap.get(item.folder) ?? 0) + 1);
  }

  return [...folderMap.entries()]
    .map(([folder, count]) => ({ folder, count }))
    .sort((a, b) => a.folder.localeCompare(b.folder, "th"));
}

export async function getMediaForUser(userId: string, folder?: string) {
  const supabase = await createClient();

  let query = supabase
    .from("media_library")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (folder && folder !== "all") {
    query = query.eq("folder", folder);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((item) => ({
    ...item,
    file_size: Number(item.file_size),
  })) as MediaRecord[];
}

export async function getMediaById(userId: string, mediaId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("media_library")
    .select("*")
    .eq("user_id", userId)
    .eq("id", mediaId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return {
    ...data,
    file_size: Number(data.file_size),
  } as MediaRecord;
}

function assertStoragePathOwnership(userId: string, storagePath: string) {
  if (!storagePath.startsWith(`${userId}/`)) {
    throw new Error("เส้นทางไฟล์ไม่ถูกต้อง");
  }
}

export async function registerMedia(userId: string, input: RegisterMediaInput) {
  assertStoragePathOwnership(userId, input.storage_path);

  const fileType = getFileTypeForMimeType(input.mime_type);

  if (!fileType) {
    throw new Error("ประเภทไฟล์ไม่รองรับ");
  }

  const supabase = await createClient();

  const { data: existingObject, error: objectError } = await supabase.storage
    .from(input.storage_bucket)
    .list(input.storage_path.split("/").slice(0, -1).join("/"), {
      search: input.storage_path.split("/").pop(),
    });

  if (objectError) {
    throw new Error(objectError.message);
  }

  const fileName = input.storage_path.split("/").pop();

  if (!existingObject?.some((item) => item.name === fileName)) {
    throw new Error("ไม่พบไฟล์ใน Storage — อัปโหลดไม่สำเร็จ");
  }

  const { data, error } = await supabase
    .from("media_library")
    .insert({
      user_id: userId,
      name: input.name,
      folder: input.folder,
      file_type: fileType,
      mime_type: input.mime_type,
      file_size: input.file_size,
      storage_bucket: input.storage_bucket,
      storage_path: input.storage_path,
      public_url: input.public_url,
      width: input.width ?? null,
      height: input.height ?? null,
      duration_seconds: input.duration_seconds ?? null,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    ...data,
    file_size: Number(data.file_size),
  } as MediaRecord;
}

export async function updateMedia(userId: string, mediaId: string, input: UpdateMediaInput) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("media_library")
    .update({
      ...(input.name ? { name: input.name } : {}),
      ...(input.folder ? { folder: input.folder } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", mediaId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    ...data,
    file_size: Number(data.file_size),
  } as MediaRecord;
}

export async function deleteMedia(userId: string, mediaId: string) {
  const media = await getMediaById(userId, mediaId);

  if (!media) {
    throw new Error("ไม่พบไฟล์");
  }

  const supabase = await createClient();

  const { error: storageError } = await supabase.storage
    .from(media.storage_bucket)
    .remove([media.storage_path]);

  if (storageError) {
    throw new Error(storageError.message);
  }

  const { error } = await supabase
    .from("media_library")
    .delete()
    .eq("user_id", userId)
    .eq("id", mediaId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function bulkDeleteMedia(userId: string, mediaIds: string[]) {
  for (const mediaId of mediaIds) {
    await deleteMedia(userId, mediaId);
  }
}

function parseYearMonth(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return null;
  return { year, month };
}

export async function deleteMediaByMonth(userId: string, yearMonth: string) {
  const parsed = parseYearMonth(yearMonth);
  if (!parsed) {
    throw new Error("รูปแบบเดือนไม่ถูกต้อง (YYYY-MM)");
  }

  const start = new Date(parsed.year, parsed.month - 1, 1, 0, 0, 0, 0);
  const end = new Date(parsed.year, parsed.month, 1, 0, 0, 0, 0);

  const supabase = await createClient();

  const { data: rows, error } = await supabase
    .from("media_library")
    .select("id, storage_bucket, storage_path")
    .eq("user_id", userId)
    .gte("created_at", start.toISOString())
    .lt("created_at", end.toISOString());

  if (error) {
    throw new Error(error.message);
  }

  const items =
    (rows ?? []).map((row) => ({
      id: String(row.id),
      bucket: String(row.storage_bucket),
      path: String(row.storage_path),
    })) ?? [];

  if (items.length === 0) {
    return { deletedCount: 0 };
  }

  const byBucket = new Map<string, string[]>();
  for (const item of items) {
    const list = byBucket.get(item.bucket) ?? [];
    list.push(item.path);
    byBucket.set(item.bucket, list);
  }

  for (const [bucket, paths] of byBucket.entries()) {
    // delete in chunks to avoid large payloads
    for (let i = 0; i < paths.length; i += 100) {
      const chunk = paths.slice(i, i + 100);
      const { error: storageError } = await supabase.storage.from(bucket).remove(chunk);
      if (storageError) {
        throw new Error(storageError.message);
      }
    }
  }

  const ids = items.map((item) => item.id);
  for (let i = 0; i < ids.length; i += 200) {
    const chunk = ids.slice(i, i + 200);
    const { error: deleteError } = await supabase
      .from("media_library")
      .delete()
      .eq("user_id", userId)
      .in("id", chunk);
    if (deleteError) {
      throw new Error(deleteError.message);
    }
  }

  return { deletedCount: items.length };
}
