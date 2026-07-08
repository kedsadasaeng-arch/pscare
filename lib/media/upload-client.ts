"use client";

import {
  buildStoragePath,
  getBucketForMimeType,
  getFileTypeForMimeType,
  IMAGE_MAX_BYTES,
  sanitizeFolderName,
  VIDEO_MAX_BYTES,
} from "@/lib/media/constants";
import { createClient } from "@/lib/supabase/client";

function getImageDimensions(file: File) {
  return new Promise<{ width: number; height: number }>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new window.Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.width, height: image.height });
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("โหลดรูปไม่สำเร็จ"));
    };

    image.src = url;
  });
}

function getVideoDuration(file: File) {
  return new Promise<number>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");

    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Math.round(video.duration));
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("โหลดวิดีโอไม่สำเร็จ"));
    };
    video.src = url;
  });
}

export type UploadedMediaPayload = {
  name: string;
  folder: string;
  mime_type: string;
  file_size: number;
  storage_bucket: string;
  storage_path: string;
  public_url: string;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
};

export async function uploadMediaFile(userId: string, file: File, folder: string) {
  const bucket = getBucketForMimeType(file.type);
  const fileType = getFileTypeForMimeType(file.type);

  if (!bucket || !fileType) {
    throw new Error("ประเภทไฟล์ไม่รองรับ (รองรับ JPG, PNG, GIF, WebP, MP4, MOV, WebM)");
  }

  const maxBytes = fileType === "image" ? IMAGE_MAX_BYTES : VIDEO_MAX_BYTES;

  if (file.size > maxBytes) {
    throw new Error(
      fileType === "image" ? "รูปภาพต้องไม่เกิน 10 MB" : "วิดีโอต้องไม่เกิน 100 MB",
    );
  }

  const safeFolder = sanitizeFolderName(folder) || "general";
  const storagePath = buildStoragePath(userId, safeFolder, file.name);
  const supabase = createClient();

  const { error: uploadError } = await supabase.storage.from(bucket).upload(storagePath, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(storagePath);

  let width: number | null = null;
  let height: number | null = null;
  let durationSeconds: number | null = null;

  if (fileType === "image") {
    const dimensions = await getImageDimensions(file);
    width = dimensions.width;
    height = dimensions.height;
  } else {
    durationSeconds = await getVideoDuration(file);
  }

  return {
    name: file.name,
    folder: safeFolder,
    mime_type: file.type,
    file_size: file.size,
    storage_bucket: bucket,
    storage_path: storagePath,
    public_url: publicData.publicUrl,
    width,
    height,
    duration_seconds: durationSeconds,
  } satisfies UploadedMediaPayload;
}
