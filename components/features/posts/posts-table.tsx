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
  type RowSelectionState,
} from "@tanstack/react-table";
import {
  CalendarClock,
  Copy,
  Files,
  MoreHorizontal,
  Pencil,
  Plus,
  Send,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { GroupColorBadge } from "@/components/features/groups/group-color-badge";
import { PostFormDialog } from "@/components/features/posts/post-form-dialog";
import { PostStatusBadge } from "@/components/features/posts/post-status-badge";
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
import { Label } from "@/components/ui/label";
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
import type { MediaFolderSummary, MediaRecord } from "@/lib/media/types";
import type { ContentTemplateListItem } from "@/lib/templates/types";
import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { PageGroupWithPages } from "@/lib/groups/types";
import {
  bulkChangeGroupAction,
  bulkDeletePostsAction,
  bulkPublishPostsAction,
  bulkSchedulePostsAction,
  cancelPostAction,
  clonePostAction,
  deletePostAction,
  getPostForEditAction,
  publishPostAction,
} from "@/lib/posts/actions";
import type { PostListItem, PostWithDetails } from "@/lib/posts/types";
import {
  canCancelPost,
  canDeletePost,
  canEditPost,
  canPublishPost,
} from "@/lib/posts/utils";
import type { PostStatus } from "@/types";

type PostsTableProps = {
  userId: string;
  posts: PostListItem[];
  groups: PageGroupWithPages[];
  pages: FacebookPageRecord[];
  mediaItems: MediaRecord[];
  mediaFolders: MediaFolderSummary[];
  templates: ContentTemplateListItem[];
  canPublish: boolean;
  canSchedule: boolean;
};

type StatusFilter = "all" | PostStatus;

export function PostsTable({
  userId,
  posts,
  groups,
  pages,
  mediaItems,
  mediaFolders,
  templates,
  canPublish,
  canSchedule,
}: PostsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [globalFilter, setGlobalFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [formOpen, setFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostWithDetails | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PostListItem | null>(null);
  const [bulkScheduleOpen, setBulkScheduleOpen] = useState(false);
  const [bulkGroupOpen, setBulkGroupOpen] = useState(false);
  const [bulkPublishAt, setBulkPublishAt] = useState("");
  const [bulkGroupId, setBulkGroupId] = useState("");

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => statusFilter === "all" || post.status === statusFilter);
  }, [posts, statusFilter]);

  const selectedPostIds = useMemo(
    () =>
      Object.keys(rowSelection)
        .map((index) => filteredPosts[Number(index)]?.id)
        .filter((id): id is string => Boolean(id)),
    [rowSelection, filteredPosts],
  );

  const openEdit = useCallback(
    (postId: string) => {
      startTransition(async () => {
        const result = await getPostForEditAction(postId);

        if (result.success && result.data) {
          setEditingPost(result.data);
          setFormOpen(true);
          return;
        }

        toast.error(result.success ? "ไม่พบโพสต์" : result.error);
      });
    },
    [],
  );

  const handlePublish = useCallback((postId: string) => {
    startTransition(async () => {
      const result = await publishPostAction(postId);

      if (result.success) {
        toast.success("message" in result && result.message ? result.message : "โพสต์แล้ว");
        router.refresh();
        return;
      }

      toast.error(result.error ?? "โพสต์ไม่สำเร็จ");
    });
  }, [router]);

  const handleCancel = useCallback((postId: string) => {
    startTransition(async () => {
      const result = await cancelPostAction(postId);

      if (result.success) {
        toast.success("ยกเลิก Schedule แล้ว");
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ยกเลิกไม่สำเร็จ");
    });
  }, [router]);

  const handleClone = useCallback((postId: string, mode: "clone" | "duplicate") => {
    startTransition(async () => {
      const result = await clonePostAction(postId, mode);

      if (result.success) {
        toast.success(mode === "duplicate" ? "Duplicate แล้ว" : "Clone แล้ว");
        router.refresh();
        return;
      }

      toast.error(result.error ?? "คัดลอกไม่สำเร็จ");
    });
  }, [router]);

  const columns = useMemo<ColumnDef<PostListItem>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <input
            type="checkbox"
            checked={table.getIsAllPageRowsSelected()}
            onChange={table.getToggleAllPageRowsSelectedHandler()}
            aria-label="เลือกทั้งหมด"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
            aria-label="เลือกแถว"
          />
        ),
      },
      {
        accessorKey: "title",
        header: "โพสต์",
        cell: ({ row }) => {
          const post = row.original;

          return (
            <div className="min-w-[220px]">
              <p className="font-medium">{post.title}</p>
              <p className="text-muted-foreground line-clamp-2 text-xs">{post.caption || "—"}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {post.image_count > 0 ? (
                  <Badge variant="secondary">{post.image_count} รูป</Badge>
                ) : null}
                {post.has_video ? <Badge variant="secondary">วิดีโอ</Badge> : null}
              </div>
            </div>
          );
        },
      },
      {
        id: "destination",
        header: "ปลายทาง",
        cell: ({ row }) => {
          const post = row.original;

          if (post.destination_type === "group" && post.group_name && post.group_color) {
            return <GroupColorBadge name={post.group_name} color={post.group_color} />;
          }

          return (
            <Badge variant="outline">
              Manual ({post.target_count} เพจ)
            </Badge>
          );
        },
      },
      {
        accessorKey: "target_count",
        header: "เพจ",
        cell: ({ row }) => row.original.target_count.toLocaleString(),
      },
      {
        accessorKey: "status",
        header: "สถานะ",
        cell: ({ row }) => <PostStatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "publish_at",
        header: "เวลาโพสต์",
        cell: ({ row }) =>
          row.original.publish_at
            ? new Date(row.original.publish_at).toLocaleString("th-TH")
            : "—",
      },
      {
        accessorKey: "created_at",
        header: "สร้างเมื่อ",
        cell: ({ row }) => (
          <div className="text-sm">
            <p>{new Date(row.original.created_at).toLocaleDateString("th-TH")}</p>
            {row.original.creator_name ? (
              <p className="text-muted-foreground text-xs">{row.original.creator_name}</p>
            ) : null}
          </div>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const post = row.original;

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
                {canEditPost(post.status) ? (
                  <DropdownMenuItem onClick={() => openEdit(post.id)}>
                    <Pencil className="size-4" />
                    แก้ไข
                  </DropdownMenuItem>
                ) : null}
                {canPublish && canPublishPost(post.status) ? (
                  <DropdownMenuItem onClick={() => handlePublish(post.id)}>
                    <Send className="size-4" />
                    โพสต์ทันที
                  </DropdownMenuItem>
                ) : null}
                {canCancelPost(post.status) ? (
                  <DropdownMenuItem onClick={() => handleCancel(post.id)}>
                    <XCircle className="size-4" />
                    ยกเลิก Schedule
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onClick={() => handleClone(post.id, "clone")}>
                  <Copy className="size-4" />
                  Clone
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleClone(post.id, "duplicate")}>
                  <Files className="size-4" />
                  Duplicate
                </DropdownMenuItem>
                {canDeletePost(post.status) ? (
                  <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget(post)}>
                    <Trash2 className="size-4" />
                    ลบ
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [canPublish, openEdit, handlePublish, handleCancel, handleClone],
  );

  const table = useReactTable({
    data: filteredPosts,
    columns,
    state: { globalFilter, rowSelection },
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: true,
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue).toLowerCase();
      const post = row.original;

      return (
        post.title.toLowerCase().includes(query) ||
        post.caption.toLowerCase().includes(query) ||
        (post.group_name?.toLowerCase().includes(query) ?? false) ||
        (post.creator_name?.toLowerCase().includes(query) ?? false)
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
      const result = await deletePostAction(deleteTarget.id);

      if (result.success) {
        toast.success("ลบโพสต์แล้ว");
        setDeleteTarget(null);
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ลบไม่สำเร็จ");
    });
  };

  const runBulkAction = (action: () => Promise<{ success: boolean; error?: string; message?: string }>) => {
    startTransition(async () => {
      const result = await action();

      if (result.success) {
        toast.success("message" in result && result.message ? result.message : "ดำเนินการแล้ว");
        setRowSelection({});
        router.refresh();
        return;
      }

      toast.error(result.error ?? "ดำเนินการไม่สำเร็จ");
    });
  };

  const handleBulkDelete = () => {
    const formData = new FormData();
    formData.set("post_ids", JSON.stringify(selectedPostIds));
    runBulkAction(() => bulkDeletePostsAction(formData));
  };

  const handleBulkPublish = () => {
    const formData = new FormData();
    formData.set("post_ids", JSON.stringify(selectedPostIds));
    runBulkAction(() => bulkPublishPostsAction(formData));
  };

  const handleBulkSchedule = () => {
    const formData = new FormData();
    formData.set("post_ids", JSON.stringify(selectedPostIds));
    formData.set("publish_at", bulkPublishAt);
    runBulkAction(() => bulkSchedulePostsAction(formData));
    setBulkScheduleOpen(false);
  };

  const handleBulkChangeGroup = () => {
    const formData = new FormData();
    formData.set("post_ids", JSON.stringify(selectedPostIds));
    formData.set("group_id", bulkGroupId);
    runBulkAction(() => bulkChangeGroupAction(formData));
    setBulkGroupOpen(false);
  };

  return (
    <>
      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>โพสต์ ({posts.length})</CardTitle>
              <CardDescription>Draft, Schedule, Publish — ส่งหลายเพจพร้อมกัน</CardDescription>
            </div>
            <Button
              onClick={() => {
                setEditingPost(null);
                setFormOpen(true);
              }}
            >
              <Plus />
              สร้างโพสต์
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Input
              placeholder="ค้นหาหัวข้อ, เนื้อหา, กลุ่ม..."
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
                <SelectValue placeholder="สถานะ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">สถานะทั้งหมด</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="publishing">Publishing</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {selectedPostIds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
              <span className="text-sm">เลือก {selectedPostIds.length} รายการ</span>
              <Button variant="outline" size="sm" onClick={handleBulkDelete} disabled={isPending}>
                ลบ
              </Button>
              {canPublish ? (
                <Button variant="outline" size="sm" onClick={handleBulkPublish} disabled={isPending}>
                  โพสต์ทันที
                </Button>
              ) : null}
              {canSchedule ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBulkScheduleOpen(true)}
                  disabled={isPending}
                >
                  <CalendarClock className="size-4" />
                  ตั้งเวลา
                </Button>
              ) : null}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBulkGroupOpen(true)}
                disabled={isPending}
              >
                เปลี่ยนกลุ่ม
              </Button>
            </div>
          ) : null}
        </CardHeader>

        <CardContent className="space-y-4">
          {posts.length > 0 ? (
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
                        <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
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
                          ไม่พบโพสต์ที่ตรงกับการค้นหา
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-muted-foreground text-sm">
                  แสดง {table.getRowModel().rows.length} จาก {filteredPosts.length} โพสต์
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
              ยังไม่มีโพสต์ — กด &quot;สร้างโพสต์&quot; เพื่อเริ่มต้น
            </div>
          )}
        </CardContent>
      </Card>

      <PostFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) {
            setEditingPost(null);
          }
        }}
        userId={userId}
        post={editingPost}
        groups={groups}
        pages={pages}
        mediaItems={mediaItems}
        mediaFolders={mediaFolders}
        templates={templates}
        canPublish={canPublish}
        canSchedule={canSchedule}
      />

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ลบโพสต์</DialogTitle>
            <DialogDescription>
              ต้องการลบ &quot;{deleteTarget?.title}&quot; หรือไม่?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isPending}>
              {isPending ? "กำลังลบ..." : "ลบโพสต์"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkScheduleOpen} onOpenChange={setBulkScheduleOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ตั้งเวลาโพสต์</DialogTitle>
            <DialogDescription>ตั้งเวลาให้ {selectedPostIds.length} โพสต์ที่เลือก</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="bulk-publish-at">วันเวลาโพสต์</Label>
            <Input
              id="bulk-publish-at"
              type="datetime-local"
              value={bulkPublishAt}
              onChange={(event) => setBulkPublishAt(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkScheduleOpen(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleBulkSchedule} disabled={isPending || !bulkPublishAt}>
              ตั้งเวลา
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkGroupOpen} onOpenChange={setBulkGroupOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>เปลี่ยนกลุ่ม</DialogTitle>
            <DialogDescription>เปลี่ยนกลุ่มให้ {selectedPostIds.length} โพสต์ที่เลือก</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="bulk-group">Page Group</Label>
            <Select
              value={bulkGroupId}
              onValueChange={(value) => {
                if (value) {
                  setBulkGroupId(value);
                }
              }}
            >
              <SelectTrigger id="bulk-group" className="w-full">
                <SelectValue placeholder="เลือกกลุ่ม" />
              </SelectTrigger>
              <SelectContent>
                {groups
                  .filter((group) => group.is_active)
                  .map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkGroupOpen(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleBulkChangeGroup} disabled={isPending || !bulkGroupId}>
              เปลี่ยนกลุ่ม
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
