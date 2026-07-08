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
  type ColumnFiltersState,
} from "@tanstack/react-table";
import { MoreHorizontal, Settings2 } from "lucide-react";
import { toast } from "sonner";

import { GroupColorBadge } from "@/components/features/groups/group-color-badge";
import { dismissNewPagesAction } from "@/lib/facebook/page-actions";
import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { PageGroupMembership, PageGroupWithPages, PageGroupsByPageId } from "@/lib/groups/types";
import { PageSettingsDialog } from "@/components/features/facebook/page-settings-dialog";
import { TokenStatusBadge } from "@/components/features/facebook/token-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

type FacebookPagesTableProps = {
  pages: FacebookPageRecord[];
  groupsByPageId: PageGroupsByPageId;
  groups: PageGroupWithPages[];
};

type StatusFilter = "all" | "active" | "inactive" | "new";
type TokenFilter = "all" | "active" | "expired" | "invalid";

export function FacebookPagesTable({ pages, groupsByPageId, groups }: FacebookPagesTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [tokenFilter, setTokenFilter] = useState<TokenFilter>("all");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [selectedPage, setSelectedPage] = useState<FacebookPageRecord | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const filteredPages = useMemo(() => {
    return pages.filter((page) => {
      if (statusFilter === "active" && !page.is_active) return false;
      if (statusFilter === "inactive" && page.is_active) return false;
      if (statusFilter === "new" && !page.is_new) return false;
      if (tokenFilter !== "all" && page.token_status !== tokenFilter) return false;
      return true;
    });
  }, [pages, statusFilter, tokenFilter]);

  const columns = useMemo<ColumnDef<FacebookPageRecord>[]>(
    () => [
      {
        accessorKey: "page_name",
        header: "เพจ",
        cell: ({ row }) => {
          const page = row.original;

          return (
            <div className="flex min-w-[220px] items-center gap-3">
              <div className="bg-muted relative size-10 shrink-0 overflow-hidden rounded-lg">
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
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-medium">{page.page_name}</p>
                  {page.is_new ? (
                    <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-400">
                      ใหม่
                    </Badge>
                  ) : null}
                  {!page.is_active ? <Badge variant="secondary">ปิดใช้งาน</Badge> : null}
                </div>
                <p className="text-muted-foreground truncate text-xs">{page.category ?? "ไม่ระบุหมวด"}</p>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "facebook_page_id",
        header: "Page ID",
        cell: ({ row }) => (
          <span className="font-mono text-xs">{row.original.facebook_page_id}</span>
        ),
      },
      {
        accessorKey: "fan_count",
        header: "Followers",
        cell: ({ row }) =>
          row.original.fan_count != null ? row.original.fan_count.toLocaleString() : "—",
      },
      {
        accessorKey: "token_status",
        header: "Token",
        cell: ({ row }) => <TokenStatusBadge status={row.original.token_status} />,
      },
      {
        id: "groups",
        header: "กลุ่ม",
        cell: ({ row }) => {
          const memberships = groupsByPageId[row.original.id] ?? [];

          if (memberships.length === 0) {
            return <span className="text-muted-foreground text-sm">—</span>;
          }

          return (
            <div className="flex max-w-[200px] flex-wrap gap-1">
              {memberships.map((group: PageGroupMembership) => (
                <GroupColorBadge key={group.id} name={group.name} color={group.color} />
              ))}
            </div>
          );
        },
      },
      {
        accessorKey: "connected_at",
        header: "เชื่อมเมื่อ",
        cell: ({ row }) => (
          <span className="text-sm">
            {new Date(row.original.connected_at).toLocaleDateString("th-TH")}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const page = row.original;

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
                    setSelectedPage(page);
                    setSettingsOpen(true);
                  }}
                >
                  <Settings2 className="size-4" />
                  ตั้งค่าเพจ
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [groupsByPageId],
  );

  const table = useReactTable({
    data: filteredPages,
    columns,
    state: {
      globalFilter,
      columnFilters,
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue).toLowerCase();
      const page = row.original;

      return (
        page.page_name.toLowerCase().includes(query) ||
        page.facebook_page_id.includes(query) ||
        (page.category?.toLowerCase().includes(query) ?? false) ||
        (page.notes?.toLowerCase().includes(query) ?? false)
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  const handleDismissNew = () => {
    startTransition(async () => {
      const result = await dismissNewPagesAction();

      if (result.success) {
        toast.success("ปิดป้ายเพจใหม่ทั้งหมดแล้ว");
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ดำเนินการไม่สำเร็จ");
    });
  };

  if (pages.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>รายการเพจ</CardTitle>
          <CardDescription>ยังไม่มีเพจ — กด Connect Facebook เพื่อดึงรายการ</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>รายการเพจ ({pages.length})</CardTitle>
              <CardDescription>ค้นหา กรอง และตั้งค่าเพจแต่ละรายการ</CardDescription>
            </div>
            <Button
              variant="outline"
              onClick={handleDismissNew}
              disabled={isPending || pages.every((page) => !page.is_new)}
            >
              ปิดป้าย &quot;ใหม่&quot; ทั้งหมด
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Input
              placeholder="ค้นหาชื่อเพจ, Page ID, หมวด..."
              value={globalFilter}
              onChange={(event) => setGlobalFilter(event.target.value)}
              className="xl:col-span-2"
            />

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                if (value) {
                  setStatusFilter(value as StatusFilter);
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="สถานะเพจ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">สถานะทั้งหมด</SelectItem>
                <SelectItem value="active">เปิดใช้งาน</SelectItem>
                <SelectItem value="inactive">ปิดใช้งาน</SelectItem>
                <SelectItem value="new">เพจใหม่</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={tokenFilter}
              onValueChange={(value) => {
                if (value) {
                  setTokenFilter(value as TokenFilter);
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Token Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Token ทั้งหมด</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="invalid">Invalid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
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
                      ไม่พบเพจที่ตรงกับการค้นหา
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted-foreground text-sm">
              แสดง {table.getRowModel().rows.length} จาก {filteredPages.length} เพจ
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
        </CardContent>
      </Card>

      <PageSettingsDialog
        page={selectedPage}
        groups={groups}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
    </>
  );
}
