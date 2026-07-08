"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { GroupColorBadge } from "@/components/features/groups/group-color-badge";
import { updateFacebookPageAction } from "@/lib/facebook/page-actions";
import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { PageGroupWithPages } from "@/lib/groups/types";
import { TokenStatusBadge } from "@/components/features/facebook/token-status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type PageSettingsDialogProps = {
  page: FacebookPageRecord | null;
  groups: PageGroupWithPages[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PageSettingsDialog({
  page,
  groups,
  open,
  onOpenChange,
}: PageSettingsDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isActive, setIsActive] = useState(true);
  const [notes, setNotes] = useState("");
  const [defaultGroupId, setDefaultGroupId] = useState<string | null>(null);

  useEffect(() => {
    if (page) {
      setIsActive(page.is_active);
      setNotes(page.notes ?? "");
      setDefaultGroupId(page.default_group_id);
    }
  }, [page]);

  if (!page) {
    return null;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData();
    formData.set("is_active", isActive ? "true" : "false");
    formData.set("notes", notes);
    formData.set("default_group_id", defaultGroupId ?? "");

    startTransition(async () => {
      const result = await updateFacebookPageAction(page.id, formData);

      if (result.success) {
        toast.success("บันทึกการตั้งค่าเพจแล้ว");
        onOpenChange(false);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "บันทึกไม่สำเร็จ");
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>ตั้งค่าเพจ</DialogTitle>
          <DialogDescription>จัดการสถานะและหมายเหตุของเพจ (ไม่ต้องใส่ token มือ)</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3">
          <div className="bg-muted relative size-12 shrink-0 overflow-hidden rounded-lg">
            {page.picture_url ? (
              <Image
                src={page.picture_url}
                alt={page.page_name}
                fill
                className="object-cover"
                unoptimized
              />
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{page.page_name}</p>
            <p className="text-muted-foreground text-sm">ID: {page.facebook_page_id}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label htmlFor={`active-${page.id}`}>เปิดใช้งานเพจ</Label>
              <p className="text-muted-foreground text-xs">ปิดชั่วคราวเพื่อไม่ให้โพสต์ไปเพจนี้</p>
            </div>
            <Switch
              id={`active-${page.id}`}
              checked={isActive}
              onCheckedChange={setIsActive}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`notes-${page.id}`}>หมายเหตุ</Label>
            <Textarea
              id={`notes-${page.id}`}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder='เช่น "ศูนย์ขอนแก่น เปิดใหม่"'
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`default-group-${page.id}`}>Default Group</Label>
            <Select
              value={defaultGroupId ?? "none"}
              onValueChange={(value) => {
                if (value === "none") {
                  setDefaultGroupId(null);
                  return;
                }

                setDefaultGroupId(value);
              }}
            >
              <SelectTrigger id={`default-group-${page.id}`} className="w-full">
                <SelectValue placeholder="ไม่ระบุ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">ไม่ระบุ</SelectItem>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    <span className="flex items-center gap-2">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: group.color }}
                      />
                      {group.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-muted-foreground text-xs">
              กลุ่มเริ่มต้นเมื่อสร้างโพสต์ (Phase 6)
            </p>
          </div>

          <div className="space-y-2 rounded-lg border p-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Token Status</span>
              <TokenStatusBadge status={page.token_status} />
            </div>
            {defaultGroupId ? (
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">กลุ่มที่เลือก</span>
                {(() => {
                  const group = groups.find((item) => item.id === defaultGroupId);
                  return group ? (
                    <GroupColorBadge name={group.name} color={group.color} />
                  ) : (
                    <span className="text-muted-foreground text-xs">ไม่พบกลุ่ม</span>
                  );
                })()}
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">เชื่อมเมื่อ</span>
              <span>{new Date(page.connected_at).toLocaleString("th-TH")}</span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ยกเลิก
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "กำลังบันทึก..." : "บันทึก"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
