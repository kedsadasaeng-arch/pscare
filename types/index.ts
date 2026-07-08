export type { Profile } from "@/types/database";

export type UserRole = "super_admin" | "admin" | "editor";

export type PostStatus =
  | "draft"
  | "scheduled"
  | "publishing"
  | "published"
  | "failed"
  | "cancelled";

export type PublishType = "now" | "schedule";

export type TokenStatus = "active" | "expired" | "invalid";

export type ApiResponse<T> = {
  data?: T;
  error?: string;
  message?: string;
};
