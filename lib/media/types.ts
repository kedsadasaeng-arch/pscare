export type MediaFileType = "image" | "video";

export type MediaRecord = {
  id: string;
  user_id: string;
  name: string;
  folder: string;
  file_type: MediaFileType;
  mime_type: string;
  file_size: number;
  storage_bucket: string;
  storage_path: string;
  public_url: string;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  created_at: string;
  updated_at: string;
};

export type MediaStats = {
  total: number;
  images: number;
  videos: number;
  totalSize: number;
};

export type MediaFolderSummary = {
  folder: string;
  count: number;
};
