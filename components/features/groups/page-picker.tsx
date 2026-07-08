"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Check } from "lucide-react";

import type { FacebookPageRecord } from "@/lib/facebook/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PagePickerProps = {
  pages: FacebookPageRecord[];
  selectedPageIds: string[];
  onChange: (pageIds: string[]) => void;
};

export function PagePicker({ pages, selectedPageIds, onChange }: PagePickerProps) {
  const [search, setSearch] = useState("");

  const activePages = useMemo(
    () => pages.filter((page) => page.is_active),
    [pages],
  );

  const filteredPages = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return activePages;
    }

    return activePages.filter(
      (page) =>
        page.page_name.toLowerCase().includes(query) ||
        page.facebook_page_id.includes(query) ||
        (page.category?.toLowerCase().includes(query) ?? false),
    );
  }, [activePages, search]);

  const selectedSet = useMemo(() => new Set(selectedPageIds), [selectedPageIds]);

  const togglePage = (pageId: string) => {
    if (selectedSet.has(pageId)) {
      onChange(selectedPageIds.filter((id) => id !== pageId));
      return;
    }

    onChange([...selectedPageIds, pageId]);
  };

  const handleSelectAll = () => {
    const visibleIds = filteredPages.map((page) => page.id);
    const merged = new Set([...selectedPageIds, ...visibleIds]);
    onChange([...merged]);
  };

  const handleClearVisible = () => {
    const visibleIds = new Set(filteredPages.map((page) => page.id));
    onChange(selectedPageIds.filter((pageId) => !visibleIds.has(pageId)));
  };

  if (pages.length === 0) {
    return (
      <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
        ยังไม่มีเพจ — ไปที่หน้า Facebook Pages เพื่อ Connect และ Sync ก่อน
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="ค้นหาเพจ..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={handleSelectAll}>
            เลือกทั้งหมด
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleClearVisible}>
            ล้างที่แสดง
          </Button>
        </div>
      </div>

      <p className="text-muted-foreground text-xs">
        เลือกแล้ว {selectedPageIds.length} / {activePages.length} เพจ
      </p>

      <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border p-2">
        {filteredPages.length > 0 ? (
          filteredPages.map((page) => {
            const isSelected = selectedSet.has(page.id);

            return (
              <button
                key={page.id}
                type="button"
                onClick={() => togglePage(page.id)}
                className={cn(
                  "hover:bg-muted flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors",
                  isSelected && "bg-muted",
                )}
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded border",
                    isSelected && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {isSelected ? <Check className="size-3" /> : null}
                </span>
                <div className="bg-muted relative size-8 shrink-0 overflow-hidden rounded-md">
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
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{page.page_name}</p>
                  <p className="text-muted-foreground truncate text-xs">{page.category ?? "ไม่ระบุหมวด"}</p>
                </div>
              </button>
            );
          })
        ) : (
          <p className="text-muted-foreground p-4 text-center text-sm">ไม่พบเพจที่ตรงกับการค้นหา</p>
        )}
      </div>
    </div>
  );
}
