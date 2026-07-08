"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { Copy, MoreHorizontal, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { TemplateCategoryBadge } from "@/components/features/templates/template-category-badge";
import { TemplateFormDialog } from "@/components/features/templates/template-form-dialog";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  cloneTemplateAction,
  deleteTemplateAction,
  seedExampleTemplatesAction,
} from "@/lib/templates/actions";
import { TEMPLATE_CATEGORIES, TEMPLATE_EXAMPLES } from "@/lib/templates/constants";
import type { ContentTemplateListItem, TemplateCategory } from "@/lib/templates/types";

type TemplatesTableProps = {
  templates: ContentTemplateListItem[];
};

type CategoryFilter = "all" | TemplateCategory;

export function TemplatesTable({ templates }: TemplatesTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [globalFilter, setGlobalFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ContentTemplateListItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContentTemplateListItem | null>(null);

  const filteredTemplates = useMemo(() => {
    return templates.filter(
      (template) => categoryFilter === "all" || template.category === categoryFilter,
    );
  }, [templates, categoryFilter]);

  const handleClone = useCallback(
    (templateId: string) => {
      startTransition(async () => {
        const result = await cloneTemplateAction(templateId);

        if (result.success) {
          toast.success("Clone เทมเพลตแล้ว");
          router.refresh();
          return;
        }

        toast.error(result.error ?? "คัดลอกไม่สำเร็จ");
      });
    },
    [router],
  );

  const columns = useMemo<ColumnDef<ContentTemplateListItem>[]>(
    () => [
      {
        accessorKey: "name",
        header: "เทมเพลต",
        cell: ({ row }) => {
          const template = row.original;

          return (
            <div className="min-w-[220px]">
              <p className="font-medium">{template.name}</p>
              <p className="text-muted-foreground line-clamp-2 text-xs">{template.title}</p>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "หมวด",
        cell: ({ row }) => <TemplateCategoryBadge category={row.original.category} />,
      },
      {
        accessorKey: "caption",
        header: "เนื้อหา",
        cell: ({ row }) => (
          <p className="text-muted-foreground line-clamp-2 max-w-[280px] text-sm">
            {row.original.caption || "—"}
          </p>
        ),
      },
      {
        id: "media",
        header: "สื่อ",
        cell: ({ row }) => (
          <div className="flex gap-1">
            {row.original.image_urls.length > 0 ? (
              <Badge variant="secondary">{row.original.image_urls.length} รูป</Badge>
            ) : null}
            {row.original.video_url ? <Badge variant="secondary">วิดีโอ</Badge> : null}
          </div>
        ),
      },
      {
        accessorKey: "is_active",
        header: "สถานะ",
        cell: ({ row }) =>
          row.original.is_active ? (
            <Badge className="bg-green-500/10 text-green-700 dark:text-green-400">เปิดใช้งาน</Badge>
          ) : (
            <Badge variant="secondary">ปิดใช้งาน</Badge>
          ),
      },
      {
        accessorKey: "updated_at",
        header: "อัปเดต",
        cell: ({ row }) => (
          <span className="text-sm">
            {new Date(row.original.updated_at).toLocaleDateString("th-TH")}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const template = row.original;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon" className="size-8">
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    setEditingTemplate(template);
                    setFormOpen(true);
                  }}
                >
                  <Pencil className="size-4" />
                  แก้ไข
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleClone(template.id)}>
                  <Copy className="size-4" />
                  Clone
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget(template)}>
                  <Trash2 className="size-4" />
                  ลบ
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [handleClone],
  );

  const table = useReactTable({
    data: filteredTemplates,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue).toLowerCase();
      const template = row.original;

      return (
        template.name.toLowerCase().includes(query) ||
        template.title.toLowerCase().includes(query) ||
        template.caption.toLowerCase().includes(query)
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  const handleDelete = () => {
    if (!deleteTarget) {
      return;
    }

    startTransition(async () => {
      const result = await deleteTemplateAction(deleteTarget.id);

      if (result.success) {
        toast.success("ลบเทมเพลตแล้ว");
        setDeleteTarget(null);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ลบไม่สำเร็จ");
    });
  };

  const handleSeedExamples = () => {
    startTransition(async () => {
      const result = await seedExampleTemplatesAction();

      if (result.success) {
        toast.success(
          result.created > 0
            ? `สร้างเทมเพลตตัวอย่าง ${result.created} รายการ`
            : "มีเทมเพลตอยู่แล้ว",
        );
        router.refresh();
        return;
      }

      toast.error(result.error ?? "สร้างตัวอย่างไม่สำเร็จ");
    });
  };

  return (
    <>
      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>เทมเพลต ({templates.length})</CardTitle>
              <CardDescription>สร้างเนื้อหาสำเร็จรูป แล้วเลือกไปแก้ก่อนโพสต์</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              {templates.length === 0 ? (
                <Button variant="outline" onClick={handleSeedExamples} disabled={isPending}>
                  <Sparkles />
                  สร้างตัวอย่าง
                </Button>
              ) : null}
              <Button
                onClick={() => {
                  setEditingTemplate(null);
                  setFormOpen(true);
                }}
              >
                <Plus />
                สร้างเทมเพลต
              </Button>
            </div>
          </div>

          {templates.length === 0 ? (
            <div className="bg-muted/40 rounded-lg border border-dashed p-4">
              <p className="text-sm font-medium">ตัวอย่างเทมเพลต</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TEMPLATE_EXAMPLES.map((example) => (
                  <TemplateCategoryBadge key={example.name} category={example.category} />
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid gap-3 md:grid-cols-2">
            <Input
              placeholder="ค้นหาชื่อ, หัวข้อ, เนื้อหา..."
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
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
        </CardHeader>

        <CardContent className="space-y-4">
          {templates.length > 0 ? (
            <>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead key={header.id}>
                            {header.isPlaceholder
                              ? null
                              : flexRender(header.column.columnDef.header, header.getContext())}
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows.length > 0 ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id}>
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={columns.length} className="h-24 text-center">
                          ไม่พบเทมเพลตที่ตรงกับการค้นหา
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-muted-foreground text-sm">
                  แสดง {table.getRowModel().rows.length} จาก {filteredTemplates.length} เทมเพลต
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                  >
                    ก่อนหน้า
                  </Button>
                  <span className="text-sm">
                    หน้า {table.getState().pagination.pageIndex + 1} / {table.getPageCount() || 1}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                  >
                    ถัดไป
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">
              ยังไม่มีเทมเพลต — กด &quot;สร้างตัวอย่าง&quot; หรือ &quot;สร้างเทมเพลต&quot; เพื่อเริ่มต้น
            </div>
          )}
        </CardContent>
      </Card>

      <TemplateFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) {
            setEditingTemplate(null);
          }
        }}
        template={editingTemplate}
      />

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ลบเทมเพลต</DialogTitle>
            <DialogDescription>
              ต้องการลบ &quot;{deleteTarget?.name}&quot; หรือไม่?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              {isPending ? "กำลังลบ..." : "ลบเทมเพลต"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
