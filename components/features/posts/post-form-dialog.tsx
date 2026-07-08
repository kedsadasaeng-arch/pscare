"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import type { MediaFolderSummary, MediaRecord } from "@/lib/media/types";
import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { PageGroupWithPages } from "@/lib/groups/types";
import type { ContentTemplateListItem } from "@/lib/templates/types";
import { createPostAction, updatePostAction } from "@/lib/posts/actions";
import type { PostAction, PostWithDetails } from "@/lib/posts/types";

type PostFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post?: PostWithDetails | null;
  groups: PageGroupWithPages[];
  pages: FacebookPageRecord[];
  mediaItems: MediaRecord[];
  mediaFolders: MediaFolderSummary[];
  templates: ContentTemplateListItem[];
  canPublish: boolean;
  canSchedule: boolean;
};

export function PostFormDialog({
  open,
  onOpenChange,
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

  const isEditing = Boolean(post);
  const activeGroups = useMemo(() => groups.filter((group) => group.is_active), [groups]);
  const defaultGroupId = activeGroups[0]?.id ?? null;
  const lastInitializedKey = useRef<string | null>(null);
  const selectedGroup = groupId ? activeGroups.find((group) => group.id === groupId) : null;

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
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="post-images">รูปภาพ</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setImagePickerOpen(true)}
                >
                  เลือกจาก Media Library
                </Button>
              </div>
              <Textarea
                id="post-images"
                value={imageUrlsText}
                onChange={(event) => setImageUrlsText(event.target.value)}
                placeholder="วาง URL รูป ทีละบรรทัด (สูงสุด 10 รูป)"
                rows={4}
              />
              <p className="text-muted-foreground text-xs">
                อัปโหลดที่ Media Library แล้วเลือก reuse ได้ — โพสต์ข้อความรองรับแล้ว รูปจริงใน Phase ถัดไป
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="post-video">วิดีโอ</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setVideoPickerOpen(true)}
                >
                  เลือกจาก Media Library
                </Button>
              </div>
              <Input
                id="post-video"
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://..."
              />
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
              disabled={isPending}
              onClick={() => submit("draft")}
            >
              {isPending ? "กำลังบันทึก..." : "บันทึก Draft"}
            </Button>
            {canSchedule ? (
              <Button
                type="button"
                variant="outline"
                disabled={isPending || !publishAt}
                onClick={() => submit("schedule")}
              >
                ตั้งเวลา
              </Button>
            ) : null}
            {canPublish ? (
              <Button type="button" disabled={isPending} onClick={() => submit("publish")}>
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
          const existing = imageUrlsText
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean);
          const merged = [...new Set([...existing, ...urls])].slice(0, 10);
          setImageUrlsText(merged.join("\n"));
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
