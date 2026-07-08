export const MEDIA_FOLDERS = ["general", "posts", "promotions", "templates"] as const;

export const IMAGE_BUCKET = "images";
export const VIDEO_BUCKET = "videos";

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;

export const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
] as const;

export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const VIDEO_MAX_BYTES = 100 * 1024 * 1024;

export function getBucketForMimeType(mimeType: string) {
  if ((IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return IMAGE_BUCKET;
  }

  if ((VIDEO_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return VIDEO_BUCKET;
  }

  return null;
}

export function getFileTypeForMimeType(mimeType: string): "image" | "video" | null {
  if ((IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return "image";
  }

  if ((VIDEO_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return "video";
  }

  return null;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function sanitizeFolderName(folder: string) {
  return folder
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
}

export function buildStoragePath(userId: string, folder: string, fileName: string) {
  const safeFolder = sanitizeFolderName(folder) || "general";
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const uniqueName = `${crypto.randomUUID()}-${safeName}`;

  return `${userId}/${safeFolder}/${uniqueName}`;
}
