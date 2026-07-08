"use client";

import { useMemo, useState } from "react";
import { LayoutTemplate } from "lucide-react";

import { TemplateCategoryBadge } from "@/components/features/templates/template-category-badge";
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
import { TEMPLATE_CATEGORIES } from "@/lib/templates/constants";
import type { ContentTemplateListItem, TemplateCategory } from "@/lib/templates/types";

type TemplatePickerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templates: ContentTemplateListItem[];
  onSelect: (template: ContentTemplateListItem) => void;
};

type CategoryFilter = "all" | TemplateCategory;

export function TemplatePickerDialog({
  open,
  onOpenChange,
  templates,
  onSelect,
}: TemplatePickerDialogProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");

  const activeTemplates = useMemo(
    () => templates.filter((template) => template.is_active),
    [templates],
  );

  const filteredTemplates = useMemo(() => {
    const query = search.trim().toLowerCase();

    return activeTemplates.filter((template) => {
      if (categoryFilter !== "all" && template.category !== categoryFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        template.name.toLowerCase().includes(query) ||
        template.title.toLowerCase().includes(query) ||
        template.caption.toLowerCase().includes(query)
      );
    });
  }, [activeTemplates, search, categoryFilter]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>เลือกเทมเพลต</DialogTitle>
          <DialogDescription>นำเนื้อหาสำเร็จรูปมาแก้ก่อนโพสต์</DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 md:grid-cols-2">
          <Input
            placeholder="ค้นหาเทมเพลต..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            value={categoryFilter}
            onValueChange={(value) => value && setCategoryFilter(value as CategoryFilter)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="หมวดหมู่" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ทุกหมวด</SelectItem>
              {TEMPLATE_CATEGORIES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="max-h-[50vh] space-y-2 overflow-y-auto">
          {filteredTemplates.length > 0 ? (
            filteredTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => {
                  onSelect(template);
                  onOpenChange(false);
                }}
                className="hover:bg-muted/50 w-full rounded-lg border p-4 text-left transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium">{template.name}</p>
                    <p className="text-muted-foreground mt-1 line-clamp-1 text-sm">{template.title}</p>
                    <p className="text-muted-foreground mt-2 line-clamp-2 text-xs">{template.caption}</p>
                  </div>
                  <TemplateCategoryBadge category={template.category} />
                </div>
              </button>
            ))
          ) : (
            <div className="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">
              {activeTemplates.length === 0
                ? "ยังไม่มีเทมเพลต — สร้างที่หน้า Content Templates ก่อน"
                : "ไม่พบเทมเพลตที่ตรงกับการค้นหา"}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function TemplatePickerButton({
  templates,
  onSelect,
}: {
  templates: ContentTemplateListItem[];
  onSelect: (template: ContentTemplateListItem) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <LayoutTemplate />
        เลือกเทมเพลต
      </Button>
      <TemplatePickerDialog
        open={open}
        onOpenChange={setOpen}
        templates={templates}
        onSelect={onSelect}
      />
    </>
  );
}
