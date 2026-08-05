"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { PagePicker } from "@/components/features/groups/page-picker";
import { GroupColorBadge } from "@/components/features/groups/group-color-badge";
import { MediaPickerDialog } from "@/components/features/media/media-picker-dialog";
import { TemplatePickerButton } from "@/components/features/templates/template-picker-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { registerMediaAction } from "@/lib/media/actions";
import { uploadMediaFile } from "@/lib/media/upload-client";
import type { MediaFolderSummary, MediaRecord } from "@/lib/media/types";
import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { PageGroupWithPages } from "@/lib/groups/types";
import type { ContentTemplateListItem } from "@/lib/templates/types";
import { createPostAction, updatePostAction } from "@/lib/posts/actions";
import type { PostAction, PostWithDetails } from "@/lib/posts/types";

type PostFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  post?: PostWithDetails | null;
  groups: PageGroupWithPages[];
  pages: FacebookPageRecord[];
  mediaItems: MediaRecord[];
  mediaFolders: MediaFolderSummary[];
  templates: ContentTemplateListItem[];
  canPublish: boolean;
  canSchedule: boolean;
};

function parseImageUrls(text: string) {
  return text
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function PostFormDialog({
  open,
  onOpenChange,
  userId,
  post,
  groups,
  pages,
  mediaItems,
  mediaFolders,
  templates,
  canPublish,
  canSchedule,
}: PostFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [destinationType, setDestinationType] = useState<"group" | "manual">("group");
  const [groupId, setGroupId] = useState<string | null>(null);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);
  const [imageUrlsText, setImageUrlsText] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [publishAt, setPublishAt] = useState("");
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [videoPickerOpen, setVideoPickerOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const isEditing = Boolean(post);
  const activeGroups = useMemo(() => groups.filter((group) => group.is_active), [groups]);
  const defaultGroupId = activeGroups[0]?.id ?? null;
  const lastInitializedKey = useRef<string | null>(null);
  const selectedGroup = groupId ? activeGroups.find((group) => group.id === groupId) : null;
  const imageUrls = useMemo(() => parseImageUrls(imageUrlsText), [imageUrlsText]);

  useEffect(() => {
    if (!open) {
      lastInitializedKey.current = null;
      return;
    }

    const initKey = post?.id ?? "new";
    if (lastInitializedKey.current === initKey) {
      return;
    }
    lastInitializedKey.current = initKey;

    setTitle(post?.title ?? "");
    setCaption(post?.caption ?? "");
    setDestinationType(post?.destination_type ?? "group");
    setGroupId(post?.group_id ?? defaultGroupId);
    setSelectedPageIds(post?.page_ids ?? []);
    setImageUrlsText(post?.images.map((image) => image.url).join("\n") ?? "");
    setVideoUrl(post?.video?.url ?? "");
    setPublishAt(
      post?.publish_at
        ? new Date(post.publish_at).toISOString().slice(0, 16)
        : "",
    );
  }, [open, post, defaultGroupId]);

  const appendImageUrls = (urls: string[]) => {
    const existing = parseImageUrls(imageUrlsText);
    const merged = [...new Set([...existing, ...urls])].slice(0, 10);
    setImageUrlsText(merged.join("\n"));
  };

  const removeImageUrl = (url: string) => {
    setImageUrlsText(parseImageUrls(imageUrlsText).filter((item) => item !== url).join("\n"));
  };

  const uploadFiles = async (files: FileList | File[], mode: "image" | "video") => {
    const fileArray = [...files];
    if (fileArray.length === 0) return;

    const remainingSlots = mode === "image" ? Math.max(0, 10 - imageUrls.length) : 1;
    if (mode === "image" && remainingSlots === 0) {
      toast.error("ใส่รูปได้สูงสุด 10 รูป");
      return;
    }

    const selected =
      mode === "image" ? fileArray.slice(0, remainingSlots) : fileArray.slice(0, 1);

    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];

      for (const file of selected) {
        const payload = await uploadMediaFile(userId, file, "posts");
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            formData.set(key, String(value));
          }
        });

        const result = await registerMediaAction(formData);
        if (!result.success) {
          toast.error(`${file.name}: ${result.error}`);
          continue;
        }

        uploadedUrls.push(payload.public_url);
      }

      if (uploadedUrls.length === 0) return;

      if (mode === "image") {
        appendImageUrls(uploadedUrls);
        toast.success(`อัปโหลดรูปสำเร็จ ${uploadedUrls.length} ไฟล์`);
      } else {
        setVideoUrl(uploadedUrls[0] ?? "");
        toast.success("อัปโหลดวิดีโอสำเร็จ");
      }

      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "อัปโหลดไม่สำเร็จ");
    } finally {
      setIsUploading(false);
    }
  };

  const submit = (action: PostAction) => {
    const formData = new FormData();
    formData.set("title", title);
    formData.set("caption", caption);
    formData.set("destination_type", destinationType);
    formData.set("group_id", groupId ?? "");
    formData.set("page_ids", JSON.stringify(selectedPageIds));
    formData.set("publish_type", action === "schedule" ? "schedule" : "now");
    formData.set("publish_at", action === "schedule" ? publishAt : "");
    formData.set("image_urls", imageUrlsText);
    formData.set("video_url", videoUrl);
    formData.set("action", action);

    startTransition(async () => {
      const result = isEditing
        ? await updatePostAction(post!.id, formData)
        : await createPostAction(formData);

      if (result.success) {
        toast.success(
          "message" in result && result.message ? result.message : isEditing ? "บันทึกโพสต์แล้ว" : "สร้างโพสต์แล้ว",
        );
        onOpenChange(false);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ดำเนินการไม่สำเร็จ");
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "แก้ไขโพสต์" : "สร้างโพสต์"}</DialogTitle>
          <DialogDescription>
            สร้างเนื้อหาและเลือกปลายทาง — โพสต์ไปหลายเพจพร้อมกัน
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-muted-foreground text-sm">กรอกเนื้อหา หรือเลือกจากเทมเพลตสำเร็จรูป</p>
            <TemplatePickerButton
              templates={templates}
              onSelect={(template) => {
                setTitle(template.title);
                setCaption(template.caption);
                setImageUrlsText(template.image_urls.join("\n"));
                setVideoUrl(template.video_url ?? "");
                toast.success(`โหลดเทมเพลต "${template.name}" แล้ว — แก้ไขได้ก่อนโพสต์`);
              }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="post-title">หัวข้อ</Label>
            <Input
              id="post-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="หัวข้อโพสต์"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="post-caption">เนื้อหา / Caption</Label>
            <Textarea
              id="post-caption"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="เนื้อหาโพสต์ รองรับ emoji 😊"
              rows={6}
            />
          </div>

          <div className="space-y-2">
            <Label>ปลายทาง</Label>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={destinationType === "group" ? "default" : "outline"}
                size="sm"
                onClick={() => setDestinationType("group")}
              >
                เลือกกลุ่ม
              </Button>
              <Button
                type="button"
                variant={destinationType === "manual" ? "default" : "outline"}
                size="sm"
                onClick={() => setDestinationType("manual")}
              >
                เลือกเพจเอง
              </Button>
            </div>
          </div>

          {destinationType === "group" ? (
            <div className="space-y-2">
              <Label htmlFor="post-group">Page Group</Label>
              <Select
                value={groupId ?? "none"}
                onValueChange={(value) => {
                  setGroupId(value === "none" ? null : value);
                }}
              >
                <SelectTrigger id="post-group" className="w-full">
                  <SelectValue placeholder="เลือกกลุ่ม">
                    {selectedGroup ? (
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: selectedGroup.color }}
                        />
                        {selectedGroup.name} ({selectedGroup.page_count} เพจ)
                      </span>
                    ) : null}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">เลือกกลุ่ม</SelectItem>
                  {activeGroups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: group.color }}
                        />
                        {group.name} ({group.page_count} เพจ)
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {groupId ? (
                <div className="flex flex-wrap gap-1">
                  {activeGroups
                    .find((group) => group.id === groupId)
                    ?.pages.slice(0, 6)
                    .map((page) => (
                      <GroupColorBadge
                        key={page.id}
                        name={page.page_name}
                        color={
                          activeGroups.find((group) => group.id === groupId)?.color ?? "#64748b"
                        }
                      />
                    ))}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-2">
              <Label>เลือกเพจ</Label>
              <PagePicker
                pages={pages}
                selectedPageIds={selectedPageIds}
                onChange={setSelectedPageIds}
              />
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>รูปภาพ</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    disabled={isUploading || isPending || imageUrls.length >= 10}
                    onClick={() => imageInputRef.current?.click()}
                  >
                    <Upload className="size-3.5" />
                    {isUploading ? "กำลังอัปโหลด..." : "อัปโหลดรูป"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setImagePickerOpen(true)}
                  >
                    <ImagePlus className="size-3.5" />
                    Media Library
                  </Button>
                </div>
              </div>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                multiple
                className="hidden"
                onChange={(event) => {
                  if (event.target.files) {
                    void uploadFiles(event.target.files, "image");
                    event.target.value = "";
                  }
                }}
              />
              {imageUrls.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {imageUrls.map((url) => (
                    <div key={url} className="relative aspect-square overflow-hidden rounded-md border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" className="size-full object-cover" />
                      <button
                        type="button"
                        className="bg-background/90 absolute top-1 right-1 rounded-full border p-0.5"
                        onClick={() => removeImageUrl(url)}
                        aria-label="ลบรูป"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  className="text-muted-foreground hover:bg-muted/50 flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-6 text-sm"
                  disabled={isUploading}
                  onClick={() => imageInputRef.current?.click()}
                >
                  <Upload className="size-5" />
                  คลิกเพื่ออัปโหลดรูป (สูงสุด 10 รูป)
                </button>
              )}
              <p className="text-muted-foreground text-xs">
                อัปโหลดตรงนี้ได้เลย หรือเลือกจาก Media Library — รองรับ JPG, PNG, GIF, WebP (สูงสุด 10 MB/รูป)
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label htmlFor="post-video">วิดีโอ</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    disabled={isUploading || isPending}
                    onClick={() => videoInputRef.current?.click()}
                  >
                    <Upload className="size-3.5" />
                    อัปโหลดวิดีโอ
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setVideoPickerOpen(true)}
                  >
                    Media Library
                  </Button>
                </div>
              </div>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                className="hidden"
                onChange={(event) => {
                  if (event.target.files) {
                    void uploadFiles(event.target.files, "video");
                    event.target.value = "";
                  }
                }}
              />
              <Input
                id="post-video"
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="หรือวาง URL วิดีโอ"
              />
              <p className="text-muted-foreground text-xs">รองรับ MP4, MOV, WebM (สูงสุด 100 MB)</p>
            </div>
          </div>

          {canSchedule ? (
            <div className="space-y-2">
              <Label htmlFor="post-publish-at">วันเวลาโพสต์ (สำหรับ Schedule)</Label>
              <Input
                id="post-publish-at"
                type="datetime-local"
                value={publishAt}
                onChange={(event) => setPublishAt(event.target.value)}
              />
            </div>
          ) : null}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            ยกเลิก
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={isPending || isUploading}
              onClick={() => submit("draft")}
            >
              {isPending ? "กำลังบันทึก..." : "บันทึก Draft"}
            </Button>
            {canSchedule ? (
              <Button
                type="button"
                variant="outline"
                disabled={isPending || isUploading || !publishAt}
                onClick={() => submit("schedule")}
              >
                ตั้งเวลา
              </Button>
            ) : null}
            {canPublish ? (
              <Button
                type="button"
                disabled={isPending || isUploading}
                onClick={() => submit("publish")}
              >
                โพสต์ทันที
              </Button>
            ) : null}
          </div>
        </DialogFooter>
      </DialogContent>

      <MediaPickerDialog
        open={imagePickerOpen}
        onOpenChange={setImagePickerOpen}
        items={mediaItems}
        folders={mediaFolders}
        mode="image"
        onSelectImages={(urls) => {
          appendImageUrls(urls);
        }}
      />

      <MediaPickerDialog
        open={videoPickerOpen}
        onOpenChange={setVideoPickerOpen}
        items={mediaItems}
        folders={mediaFolders}
        mode="video"
        onSelectVideo={(url) => setVideoUrl(url)}
      />
    </Dialog>
  );
}
