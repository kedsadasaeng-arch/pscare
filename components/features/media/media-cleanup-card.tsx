"use client";

import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { deleteMediaByMonthAction } from "@/lib/media/actions";

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function buildRecentMonths(count = 12) {
  const result: string[] = [];
  const now = new Date();

  for (let i = 0; i < count; i += 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push(`${date.getFullYear()}-${pad2(date.getMonth() + 1)}`);
  }

  return result;
}

export function MediaCleanupCard() {
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const months = useMemo(() => buildRecentMonths(18), []);
  const [yearMonth, setYearMonth] = useState(months[0] ?? "");

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteMediaByMonthAction(yearMonth);
      if (result.success) {
        toast.success(`ลบไฟล์สำเร็จ ${result.deletedCount} รายการ`);
        setOpen(false);
        return;
      }
      toast.error(result.error ?? "ลบไม่สำเร็จ");
    });
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>ลบไฟล์รายเดือน</CardTitle>
          <CardDescription>กันพื้นที่เต็ม (ลบทั้ง Storage และรายการในระบบ)</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="space-y-2">
            <Label>เลือกเดือน</Label>
            <Select
              value={yearMonth}
              onValueChange={(value) => setYearMonth(value ?? "")}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="button" variant="destructive" onClick={() => setOpen(true)} disabled={!yearMonth}>
            ลบเดือนนี้
          </Button>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ยืนยันการลบไฟล์</DialogTitle>
            <DialogDescription>
              จะลบไฟล์ทั้งหมดในเดือน <span className="font-medium">{yearMonth}</span> ออกจาก Storage และฐานข้อมูล
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
              ยกเลิก
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={isPending}>
              ลบเลย
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

