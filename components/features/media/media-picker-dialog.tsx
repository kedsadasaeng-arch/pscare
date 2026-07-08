"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";

import { MediaPreviewDialog } from "@/components/features/media/media-preview-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MediaFolderSummary, MediaRecord } from "@/lib/media/types";

type MediaPickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: MediaRecord[];
  folders: MediaFolderSummary[];
  mode?: "image" | "video" | "all";
  onSelectImages?: (urls: string[]) => void;
  onSelectVideo?: (url: string) => void;
};

export function MediaPickerDialog({
  open,
  onOpenChange,
  items,
  folders,
  mode = "all",
  onSelectImages,
  onSelectVideo,
}: MediaPickerDialogProps) {
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState("all");
  const [selectedImageUrls, setSelectedImageUrls] = useState<string[]>([]);
  const [previewMedia, setPreviewMedia] = useState<MediaRecord | null>(null);

  const filteredItems = items.filter((item) => {
    if (mode === "image" && item.file_type !== "image") {
      return false;
    }

    if (mode === "video" && item.file_type !== "video") {
      return false;
    }

    if (folderFilter !== "all" && item.folder !== folderFilter) {
      return false;
    }

    const query = search.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return item.name.toLowerCase().includes(query) || item.folder.toLowerCase().includes(query);
  });

  const toggleImage = (url: string) => {
    setSelectedImageUrls((current) =>
      current.includes(url) ? current.filter((item) => item !== url) : [...current, url],
    );
  };

  const handleConfirmImages = () => {
    if (selectedImageUrls.length === 0) {
      toast.error("กรุณาเลือกรูปอย่างน้อย 1 รูป");
      return;
    }

    onSelectImages?.(selectedImageUrls);
    setSelectedImageUrls([]);
    onOpenChange(false);
    toast.success(`เลือก ${selectedImageUrls.length} รูปจาก Media Library`);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>เลือกจาก Media Library</DialogTitle>
            <DialogDescription>Reuse รูปหรือวิดีโอที่อัปโหลดไว้แล้ว</DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 md:grid-cols-2">
            <Input
              placeholder="ค้นหา..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Select value={folderFilter} onValueChange={(value) => value && setFolderFilter(value)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="โฟลเดอร์" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกโฟลเดอร์</SelectItem>
                {folders.map((folder) => (
                  <SelectItem key={folder.folder} value={folder.folder}>
                    {folder.folder}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid max-h-[50vh] gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isSelected = selectedImageUrls.includes(item.public_url);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.file_type === "image" && mode !== "video") {
                      toggleImage(item.public_url);
                      return;
                    }

                    if (item.file_type === "video" && onSelectVideo) {
                      onSelectVideo(item.public_url);
                      onOpenChange(false);
                      toast.success("เลือกวิดีโอจาก Media Library");
                      return;
                    }

                    setPreviewMedia(item);
                  }}
                  className={`rounded-lg border p-3 text-left transition-colors hover:bg-muted/50 ${
                    isSelected ? "border-primary bg-primary/5" : ""
                  }`}
                >
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {item.folder} · {item.file_type}
                  </p>
                </button>
              );
            })}
          </div>

          {mode !== "video" ? (
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                ยกเลิก
              </Button>
              <Button onClick={handleConfirmImages} disabled={selectedImageUrls.length === 0}>
                <ImagePlus />
                ใช้รูปที่เลือก ({selectedImageUrls.length})
              </Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <MediaPreviewDialog
        media={previewMedia}
        open={Boolean(previewMedia)}
        onOpenChange={(open) => !open && setPreviewMedia(null)}
        showReuseActions
        onSelectImage={(url) => {
          onSelectImages?.([url]);
          onOpenChange(false);
          setPreviewMedia(null);
        }}
        onSelectVideo={(url) => {
          onSelectVideo?.(url);
          onOpenChange(false);
          setPreviewMedia(null);
        }}
      />
    </>
  );
}
