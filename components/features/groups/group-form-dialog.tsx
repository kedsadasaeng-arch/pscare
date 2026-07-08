"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PagePicker } from "@/components/features/groups/page-picker";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  createPageGroupAction,
  updatePageGroupAction,
} from "@/lib/groups/actions";
import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { PageGroupWithPages } from "@/lib/groups/types";
import { GROUP_COLOR_PRESETS } from "@/lib/validations/page-group";
import { cn } from "@/lib/utils";

type GroupFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group?: PageGroupWithPages | null;
  pages: FacebookPageRecord[];
};

export function GroupFormDialog({ open, onOpenChange, group, pages }: GroupFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<string>(GROUP_COLOR_PRESETS[0]);
  const [isActive, setIsActive] = useState(true);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);

  const isEditing = Boolean(group);

  useEffect(() => {
    if (open) {
      setName(group?.name ?? "");
      setDescription(group?.description ?? "");
      setColor(group?.color ?? GROUP_COLOR_PRESETS[0]);
      setIsActive(group?.is_active ?? true);
      setSelectedPageIds(group?.pages.map((page) => page.id) ?? []);
    }
  }, [open, group]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData();
    formData.set("name", name);
    formData.set("description", description);
    formData.set("color", color);
    formData.set("is_active", isActive ? "true" : "false");
    formData.set("page_ids", JSON.stringify(selectedPageIds));

    startTransition(async () => {
      const result = isEditing
        ? await updatePageGroupAction(group!.id, formData)
        : await createPageGroupAction(formData);

      if (result.success) {
        toast.success(isEditing ? "บันทึกกลุ่มแล้ว" : "สร้างกลุ่มแล้ว");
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
          <DialogTitle>{isEditing ? "แก้ไขกลุ่มเพจ" : "สร้างกลุ่มเพจ"}</DialogTitle>
          <DialogDescription>
            จัดกลุ่มเพจตามคอนเทนต์ เช่น เฝ้าไข้ ศูนย์อุดร ศูนย์ชัยภูมิ
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">ชื่อกลุ่ม</Label>
            <Input
              id="group-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="เช่น เฝ้าไข้"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="group-description">คำอธิบาย</Label>
            <Textarea
              id="group-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="รายละเอียดเพิ่มเติม (ไม่บังคับ)"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label>สีป้ายกลุ่ม</Label>
            <div className="flex flex-wrap gap-2">
              {GROUP_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  className={cn(
                    "size-8 rounded-full border-2 transition-transform hover:scale-105",
                    color === preset ? "border-foreground scale-105" : "border-transparent",
                  )}
                  style={{ backgroundColor: preset }}
                  aria-label={`เลือกสี ${preset}`}
                />
              ))}
            </div>
            <Input
              value={color}
              onChange={(event) => setColor(event.target.value)}
              placeholder="#3b82f6"
              className="font-mono text-sm"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label htmlFor="group-active">เปิดใช้งานกลุ่ม</Label>
              <p className="text-muted-foreground text-xs">ปิดชั่วคราวเพื่อไม่ให้เลือกกลุ่มนี้ตอนโพสต์</p>
            </div>
            <Switch id="group-active" checked={isActive} onCheckedChange={setIsActive} />
          </div>

          <div className="space-y-2">
            <Label>เลือกเพจในกลุ่ม</Label>
            <PagePicker
              pages={pages}
              selectedPageIds={selectedPageIds}
              onChange={setSelectedPageIds}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "กำลังบันทึก..." : isEditing ? "บันทึก" : "สร้างกลุ่ม"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
