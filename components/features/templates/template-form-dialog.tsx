"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { TemplateCategoryBadge } from "@/components/features/templates/template-category-badge";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createTemplateAction, updateTemplateAction } from "@/lib/templates/actions";
import { TEMPLATE_CATEGORIES } from "@/lib/templates/constants";
import type { ContentTemplateListItem } from "@/lib/templates/types";

type TemplateFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: ContentTemplateListItem | null;
};

export function TemplateFormDialog({ open, onOpenChange, template }: TemplateFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("general");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [imageUrlsText, setImageUrlsText] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const isEditing = Boolean(template);

  useEffect(() => {
    if (!open) {
      return;
    }

    setName(template?.name ?? "");
    setCategory(template?.category ?? "general");
    setTitle(template?.title ?? "");
    setCaption(template?.caption ?? "");
    setImageUrlsText(template?.image_urls.join("\n") ?? "");
    setVideoUrl(template?.video_url ?? "");
    setIsActive(template?.is_active ?? true);
  }, [open, template]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData();
    formData.set("name", name);
    formData.set("category", category);
    formData.set("title", title);
    formData.set("caption", caption);
    formData.set("image_urls", imageUrlsText);
    formData.set("video_url", videoUrl);
    formData.set("is_active", isActive ? "true" : "false");

    startTransition(async () => {
      const result = isEditing
        ? await updateTemplateAction(template!.id, formData)
        : await createTemplateAction(formData);

      if (result.success) {
        toast.success(isEditing ? "บันทึกเทมเพลตแล้ว" : "สร้างเทมเพลตแล้ว");
        onOpenChange(false);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ดำเนินการไม่สำเร็จ");
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "แก้ไขเทมเพลต" : "สร้างเทมเพลต"}</DialogTitle>
          <DialogDescription>
            สร้างเนื้อหาสำเร็จรูป แล้วนำไปแก้ก่อนโพสต์ได้
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="template-name">ชื่อเทมเพลต</Label>
              <Input
                id="template-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="เช่น เฝ้าไข้ 24 ชม."
                required
              />
            </div>
            <div className="space-y-2">
              <Label>หมวดหมู่</Label>
              <Select value={category} onValueChange={(value) => value && setCategory(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="เลือกหมวด" />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATE_CATEGORIES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="template-title">หัวข้อโพสต์</Label>
            <Input
              id="template-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="หัวข้อที่จะใส่ในโพสต์"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="template-caption">เนื้อหา / Caption</Label>
            <Textarea
              id="template-caption"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="เนื้อหาโพสต์ รองรับ emoji"
              rows={8}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="template-images">รูปภาพ (URL)</Label>
              <Textarea
                id="template-images"
                value={imageUrlsText}
                onChange={(event) => setImageUrlsText(event.target.value)}
                placeholder="วาง URL รูป ทีละบรรทัด"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-video">วิดีโอ (URL)</Label>
              <Input
                id="template-video"
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label htmlFor="template-active">เปิดใช้งาน</Label>
              <p className="text-muted-foreground text-xs">ปิดชั่วคราวเพื่อไม่ให้เลือกใช้ตอนโพสต์</p>
            </div>
            <Switch id="template-active" checked={isActive} onCheckedChange={setIsActive} />
          </div>

          {category ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">ตัวอย่างป้าย:</span>
              <TemplateCategoryBadge category={category as ContentTemplateListItem["category"]} />
            </div>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "กำลังบันทึก..." : isEditing ? "บันทึก" : "สร้างเทมเพลต"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
