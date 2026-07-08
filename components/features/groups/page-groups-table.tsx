"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { GroupColorBadge } from "@/components/features/groups/group-color-badge";
import { GroupFormDialog } from "@/components/features/groups/group-form-dialog";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deletePageGroupAction } from "@/lib/groups/actions";
import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { PageGroupWithPages } from "@/lib/groups/types";
import { contentGroupExamples } from "@/lib/config/navigation";

type PageGroupsTableProps = {
  groups: PageGroupWithPages[];
  pages: FacebookPageRecord[];
};

export function PageGroupsTable({ groups, pages }: PageGroupsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [globalFilter, setGlobalFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<PageGroupWithPages | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PageGroupWithPages | null>(null);

  const columns = useMemo<ColumnDef<PageGroupWithPages>[]>(
    () => [
      {
        accessorKey: "name",
        header: "กลุ่ม",
        cell: ({ row }) => {
          const group = row.original;

          return (
            <div className="flex min-w-[180px] flex-col gap-1">
              <GroupColorBadge name={group.name} color={group.color} />
              {group.description ? (
                <p className="text-muted-foreground line-clamp-2 text-xs">{group.description}</p>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: "page_count",
        header: "จำนวนเพจ",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.page_count.toLocaleString()}</span>
        ),
      },
      {
        id: "pages",
        header: "เพจในกลุ่ม",
        cell: ({ row }) => {
          const group = row.original;

          if (group.pages.length === 0) {
            return <span className="text-muted-foreground text-sm">ยังไม่มีเพจ</span>;
          }

          return (
            <div className="flex max-w-[280px] flex-wrap gap-1">
              {group.pages.slice(0, 4).map((page) => (
                <Badge key={page.id} variant="secondary" className="max-w-[120px] truncate">
                  {page.page_name}
                </Badge>
              ))}
              {group.pages.length > 4 ? (
                <Badge variant="outline">+{group.pages.length - 4}</Badge>
              ) : null}
            </div>
          );
        },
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
        header: "อัปเดตล่าสุด",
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
          const group = row.original;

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
                    setEditingGroup(group);
                    setFormOpen(true);
                  }}
                >
                  <Pencil className="size-4" />
                  แก้ไข
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeleteTarget(group)}
                >
                  <Trash2 className="size-4" />
                  ลบ
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [],
  );

  const table = useReactTable({
    data: groups,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue).toLowerCase();
      const group = row.original;

      return (
        group.name.toLowerCase().includes(query) ||
        (group.description?.toLowerCase().includes(query) ?? false) ||
        group.pages.some((page) => page.page_name.toLowerCase().includes(query))
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 10 },
    },
  });

  const handleDelete = () => {
    if (!deleteTarget) {
      return;
    }

    startTransition(async () => {
      const result = await deletePageGroupAction(deleteTarget.id);

      if (result.success) {
        toast.success("ลบกลุ่มแล้ว");
        setDeleteTarget(null);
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
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>กลุ่มเพจ ({groups.length})</CardTitle>
              <CardDescription>จัดกลุ่มเพจตามคอนเทนต์ — ขยายได้ไม่จำกัด</CardDescription>
            </div>
            <Button
              onClick={() => {
                setEditingGroup(null);
                setFormOpen(true);
              }}
            >
              <Plus />
              สร้างกลุ่ม
            </Button>
          </div>

          {groups.length === 0 ? (
            <div className="bg-muted/40 rounded-lg border border-dashed p-4">
              <p className="text-sm font-medium">ตัวอย่างกลุ่มที่ใช้บ่อย</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {contentGroupExamples.map((example) => (
                  <GroupColorBadge key={example.name} name={example.name} color={example.color} />
                ))}
              </div>
            </div>
          ) : null}

          <Input
            placeholder="ค้นหาชื่อกลุ่ม, คำอธิบาย, ชื่อเพจ..."
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
          />
        </CardHeader>

        <CardContent className="space-y-4">
          {groups.length > 0 ? (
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
                          ไม่พบกลุ่มที่ตรงกับการค้นหา
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-muted-foreground text-sm">
                  แสดง {table.getRowModel().rows.length} จาก {groups.length} กลุ่ม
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
              ยังไม่มีกลุ่มเพจ — กด &quot;สร้างกลุ่ม&quot; เพื่อเริ่มจัดกลุ่มเพจของคุณ
            </div>
          )}
        </CardContent>
      </Card>

      <GroupFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) {
            setEditingGroup(null);
          }
        }}
        group={editingGroup}
        pages={pages}
      />

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ลบกลุ่มเพจ</DialogTitle>
            <DialogDescription>
              ต้องการลบกลุ่ม &quot;{deleteTarget?.name}&quot; หรือไม่? เพจจะไม่ถูกลบ — มีแค่การยกเลิกการจัดกลุ่มเท่านั้น
            </DialogDescription>
          </DialogHeader>

          {deleteTarget && deleteTarget.pages.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {deleteTarget.pages.slice(0, 6).map((page) => (
                <div key={page.id} className="flex items-center gap-1 rounded-md border px-2 py-1 text-xs">
                  <div className="bg-muted relative size-4 overflow-hidden rounded-sm">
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
                  <span className="max-w-[100px] truncate">{page.page_name}</span>
                </div>
              ))}
            </div>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              {isPending ? "กำลังลบ..." : "ลบกลุ่ม"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
