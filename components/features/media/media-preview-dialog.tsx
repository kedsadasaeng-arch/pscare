"use client";

import Image from "next/image";
import { Copy, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatFileSize } from "@/lib/media/constants";
import type { MediaRecord } from "@/lib/media/types";

type MediaPreviewDialogProps = {
  media: MediaRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (media: MediaRecord) => void;
  showReuseActions?: boolean;
  onSelectImage?: (url: string) => void;
  onSelectVideo?: (url: string) => void;
};

export function MediaPreviewDialog({
  media,
  open,
  onOpenChange,
  onDelete,
  showReuseActions = false,
  onSelectImage,
  onSelectVideo,
}: MediaPreviewDialogProps) {
  if (!media) {
    return null;
  }

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(media.public_url);
    toast.success("คัดลอก URL แล้ว");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{media.name}</DialogTitle>
          <DialogDescription>
            {media.folder} · {formatFileSize(media.file_size)} · {media.mime_type}
          </DialogDescription>
        </DialogHeader>

        <div className="bg-muted/30 overflow-hidden rounded-xl border">
          {media.file_type === "image" ? (
            <div className="relative aspect-video w-full">
              <Image
                src={media.public_url}
                alt={media.name}
                fill
                className="object-contain"
                unoptimized
              />
            </div>
          ) : (
            <video src={media.public_url} controls className="max-h-[50vh] w-full" />
          )}
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          <Badge variant="secondary">{media.file_type}</Badge>
          <Badge variant="outline">{media.folder}</Badge>
          {media.width && media.height ? (
            <Badge variant="outline">
              {media.width}×{media.height}
            </Badge>
          ) : null}
          {media.duration_seconds ? (
            <Badge variant="outline">{media.duration_seconds}s</Badge>
          ) : null}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={handleCopyUrl}>
              <Copy />
              คัดลอก URL
            </Button>
            {onDelete ? (
              <Button type="button" variant="destructive" onClick={() => onDelete(media)}>
                <Trash2 />
                ลบ
              </Button>
            ) : null}
          </div>
          {showReuseActions ? (
            <div className="flex flex-wrap gap-2">
              {media.file_type === "image" && onSelectImage ? (
                <Button type="button" onClick={() => onSelectImage(media.public_url)}>
                  ใช้เป็นรูปโพสต์
                </Button>
              ) : null}
              {media.file_type === "video" && onSelectVideo ? (
                <Button type="button" onClick={() => onSelectVideo(media.public_url)}>
                  ใช้เป็นวิดีโอโพสต์
                </Button>
              ) : null}
            </div>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
