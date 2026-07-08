import type { PostStatus } from "@/types";

export const postStatusLabels: Record<PostStatus, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  publishing: "Publishing",
  published: "Published",
  failed: "Failed",
  cancelled: "Cancelled",
};

export const postStatusClassName: Record<PostStatus, string> = {
  draft: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
  scheduled: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  publishing: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  published: "bg-green-500/10 text-green-700 dark:text-green-400",
  failed: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
};

export function canEditPost(status: PostStatus) {
  return status === "draft" || status === "scheduled" || status === "failed";
}

export function canDeletePost(status: PostStatus) {
  return status !== "publishing";
}

export function canPublishPost(status: PostStatus) {
  return status === "draft" || status === "failed";
}

export function canSchedulePost(status: PostStatus) {
  return status === "draft" || status === "failed";
}

export function canCancelPost(status: PostStatus) {
  return status === "scheduled";
}
