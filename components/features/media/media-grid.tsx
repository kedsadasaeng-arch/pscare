"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Film, ImageIcon, MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { MediaPreviewDialog } from "@/components/features/media/media-preview-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bulkDeleteMediaAction, deleteMediaAction } from "@/lib/media/actions";
import { formatFileSize } from "@/lib/media/constants";
import type { MediaFolderSummary, MediaRecord } from "@/lib/media/types";

type MediaGridProps = {
  items: MediaRecord[];
  folders: MediaFolderSummary[];
};

type TypeFilter = "all" | "image" | "video";

export function MediaGrid({ items, folders }: MediaGridProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewMedia, setPreviewMedia] = useState<MediaRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaRecord | null>(null);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      if (folderFilter !== "all" && item.folder !== folderFilter) {
        return false;
      }

      if (typeFilter !== "all" && item.file_type !== typeFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        item.name.toLowerCase().includes(query) ||
        item.folder.toLowerCase().includes(query) ||
        item.mime_type.toLowerCase().includes(query)
      );
    });
  }, [items, search, folderFilter, typeFilter]);

  const toggleSelect = (mediaId: string) => {
    setSelectedIds((current) =>
      current.includes(mediaId)
        ? current.filter((id) => id !== mediaId)
        : [...current, mediaId],
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) {
      return;
    }

    startTransition(async () => {
      const result = await deleteMediaAction(deleteTarget.id);

      if (result.success) {
        toast.success("ลบไฟล์แล้ว");
        setDeleteTarget(null);
        setPreviewMedia(null);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ลบไม่สำเร็จ");
    });
  };

  const handleBulkDelete = () => {
    const formData = new FormData();
    formData.set("media_ids", JSON.stringify(selectedIds));

    startTransition(async () => {
      const result = await bulkDeleteMediaAction(formData);

      if (result.success) {
        toast.success("ลบไฟล์ที่เลือกแล้ว");
        setSelectedIds([]);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ลบไม่สำเร็จ");
    });
  };

  return (
    <>
      <Card>
        <CardHeader className="gap-4">
          <div>
            <CardTitle>คลังสื่อ ({items.length})</CardTitle>
            <CardDescription>ค้นหา กรองโฟลเดอร์ และดูตัวอย่างไฟล์</CardDescription>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Input
              placeholder="ค้นหาชื่อไฟล์, โฟลเดอร์..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="xl:col-span-2"
            />
            <Select
              value={folderFilter}
              onValueChange={(value) => value && setFolderFilter(value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="โฟลเดอร์" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกโฟลเดอร์</SelectItem>
                {folders.map((folder) => (
                  <SelectItem key={folder.folder} value={folder.folder}>
                    {folder.folder} ({folder.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(value) => value && setTypeFilter(value as TypeFilter)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="ประเภท" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทุกประเภท</SelectItem>
                <SelectItem value="image">รูปภาพ</SelectItem>
                <SelectItem value="video">วิดีโอ</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedIds.length > 0 ? (
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <span className="text-sm">เลือก {selectedIds.length} ไฟล์</span>
              <Button variant="outline" size="sm" onClick={handleBulkDelete} disabled={isPending}>
                ลบที่เลือก
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                ล้าง
              </Button>
            </div>
          ) : null}
        </CardHeader>

        <CardContent>
          {filteredItems.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredItems.map((item) => {
                const isSelected = selectedIds.includes(item.id);

                return (
                  <div
                    key={item.id}
                    className={`group overflow-hidden rounded-xl border transition-shadow hover:shadow-md ${
                      isSelected ? "ring-primary ring-2" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="bg-muted relative block aspect-square w-full"
                      onClick={() => setPreviewMedia(item)}
                    >
                      {item.file_type === "image" ? (
                        <Image
                          src={item.public_url}
                          alt={item.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <Film className="text-muted-foreground size-12" />
                        </div>
                      )}
                      <div className="absolute top-2 left-2">
                        <Badge variant="secondary" className="bg-background/80">
                          {item.file_type === "image" ? (
                            <ImageIcon className="size-3" />
                          ) : (
                            <Film className="size-3" />
                          )}
                        </Badge>
                      </div>
                    </button>

                    <div className="space-y-2 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.name}</p>
                          <p className="text-muted-foreground text-xs">
                            {item.folder} · {formatFileSize(item.file_size)}
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon" className="size-8 shrink-0">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setPreviewMedia(item)}>
                              ดูตัวอย่าง
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleSelect(item.id)}>
                              {isSelected ? "ยกเลิกเลือก" : "เลือก"}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleteTarget(item)}
                            >
                              <Trash2 className="size-4" />
                              ลบ
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">
              {items.length === 0
                ? "ยังไม่มีไฟล์ — อัปโหลดรูปหรือวิดีโอเพื่อเริ่มต้น"
                : "ไม่พบไฟล์ที่ตรงกับการค้นหา"}
            </div>
          )}
        </CardContent>
      </Card>

      <MediaPreviewDialog
        media={previewMedia}
        open={Boolean(previewMedia)}
        onOpenChange={(open) => !open && setPreviewMedia(null)}
        onDelete={(media) => setDeleteTarget(media)}
      />

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ลบไฟล์</DialogTitle>
            <DialogDescription>
              ต้องการลบ &quot;{deleteTarget?.name}&quot; หรือไม่? ไฟล์จะถูกลบจาก Storage ด้วย
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              {isPending ? "กำลังลบ..." : "ลบไฟล์"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
