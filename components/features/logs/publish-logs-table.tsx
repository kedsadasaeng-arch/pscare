"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { ExternalLink, Search } from "lucide-react";

import { PostStatusBadge } from "@/components/features/posts/post-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { PostStatus } from "@/types";
import type { PublishLogItem } from "@/lib/services/publish-logs.service";

type PublishLogsTableProps = {
  logs: PublishLogItem[];
};

function formatDateTime(iso: string | null) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("th-TH", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toCsv(rows: PublishLogItem[]) {
  const header = [
    "updated_at",
    "published_at",
    "status",
    "post_title",
    "page_name",
    "facebook_post_id",
    "facebook_page_id",
    "attempt_count",
    "next_attempt_at",
    "error_message",
  ];

  const escape = (value: string) =>
    `"${value.replaceAll('"', '""').replaceAll("\n", "\\n")}"`;

  const lines = [
    header.join(","),
    ...rows.map((row) =>
      [
        row.updated_at,
        row.published_at ?? "",
        row.status,
        row.post_title,
        row.page_name,
        row.facebook_post_id ?? "",
        row.facebook_page_id,
        String(row.attempt_count),
        row.next_attempt_at ?? "",
        row.error_message ?? "",
      ]
        .map((v) => escape(v))
        .join(","),
    ),
  ];

  return lines.join("\n");
}

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

const statusItems: Array<{ value: PostStatus | "all"; label: string }> = [
  { value: "all", label: "ทั้งหมด" },
  { value: "published", label: "Published" },
  { value: "failed", label: "Failed" },
  { value: "publishing", label: "Publishing" },
  { value: "scheduled", label: "Scheduled" },
  { value: "draft", label: "Draft" },
  { value: "cancelled", label: "Cancelled" },
];

export function PublishLogsTable({ logs }: PublishLogsTableProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PostStatus | "all">("all");
  const [pageSize, setPageSize] = useState(25);
  const [pageIndex, setPageIndex] = useState(0);
  const [selected, setSelected] = useState<PublishLogItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return logs.filter((row) => {
      if (status !== "all" && row.status !== status) return false;
      if (!q) return true;

      const hay = [
        row.post_title,
        row.page_name,
        row.facebook_post_id ?? "",
        row.error_message ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [logs, search, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);
  const start = safePageIndex * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  const onExport = () => {
    const csv = toCsv(filtered);
    downloadCsv(`publish-logs-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  };

  return (
    <>
      <Card>
        <CardHeader className="gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <CardTitle>Publish Logs</CardTitle>
            <CardDescription>ประวัติการโพสต์ต่อเพจ (Success / Failed / Retry)</CardDescription>
          </div>
          <Button type="button" variant="outline" onClick={onExport} disabled={filtered.length === 0}>
            Export CSV
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="logs-search">ค้นหา</Label>
              <div className="relative">
                <Search className="text-muted-foreground absolute left-2 top-2.5 h-4 w-4" />
                <Input
                  id="logs-search"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPageIndex(0);
                  }}
                  placeholder="ค้นหาหัวข้อโพสต์, ชื่อเพจ, error…"
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>สถานะ</Label>
              <Select
                value={status}
                onValueChange={(value) => {
                  setStatus(value as PostStatus | "all");
                  setPageIndex(0);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="เลือกสถานะ" />
                </SelectTrigger>
                <SelectContent>
                  {statusItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>ต่อหน้า</Label>
              <Select
                value={String(pageSize)}
                onValueChange={(value) => {
                  setPageSize(Number(value));
                  setPageIndex(0);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[10, 25, 50, 100].map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <div className="text-muted-foreground">
              พบ {filtered.length} รายการ • หน้า {safePageIndex + 1}/{totalPages}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPageIndex((v) => Math.max(0, v - 1))}
                disabled={safePageIndex === 0}
              >
                ก่อนหน้า
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPageIndex((v) => Math.min(totalPages - 1, v + 1))}
                disabled={safePageIndex >= totalPages - 1}
              >
                ถัดไป
              </Button>
            </div>
          </div>

          <TooltipProvider>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>เวลา</TableHead>
                  <TableHead>โพสต์</TableHead>
                  <TableHead>เพจ</TableHead>
                  <TableHead>สถานะ</TableHead>
                  <TableHead className="text-right">รายละเอียด</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-muted-foreground">
                      ไม่พบข้อมูล
                    </TableCell>
                  </TableRow>
                ) : (
                  pageRows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="text-xs">
                        <div className="space-y-1">
                          <div>
                            <span className="text-muted-foreground">อัปเดต:</span>{" "}
                            {formatDateTime(row.updated_at)}
                          </div>
                          <div>
                            <span className="text-muted-foreground">โพสต์:</span>{" "}
                            {formatDateTime(row.published_at)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[320px]">
                        <div className="space-y-1">
                          <div className="truncate font-medium">{row.post_title}</div>
                          <div className="text-muted-foreground text-xs">
                            attempts {row.attempt_count}
                            {row.next_attempt_at ? ` • retry ${formatDateTime(row.next_attempt_at)}` : ""}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <div className="flex items-center gap-2">
                          {row.page_picture_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              alt={row.page_name}
                              src={row.page_picture_url}
                              className="h-7 w-7 rounded-md object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="h-7 w-7 rounded-md bg-muted" />
                          )}
                          <div className="min-w-0">
                            <div className="truncate font-medium">{row.page_name}</div>
                            <div className="text-muted-foreground truncate text-xs">
                              {row.facebook_page_id}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <PostStatusBadge status={row.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {row.facebook_post_id ? (
                            <Tooltip>
                              <TooltipTrigger>
                                <a
                                  href={cn(
                                    "https://www.facebook.com/",
                                    row.facebook_post_id,
                                  )}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex"
                                >
                                  <Button variant="outline" size="icon" type="button" aria-label="Open on Facebook">
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                </a>
                              </TooltipTrigger>
                              <TooltipContent>เปิดโพสต์บน Facebook</TooltipContent>
                            </Tooltip>
                          ) : null}
                          <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() => setSelected(row)}
                          >
                            ดู
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TooltipProvider>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => setSelected(open ? selected : null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Log Detail</DialogTitle>
            <DialogDescription>รายละเอียดต่อเพจ + error message</DialogDescription>
          </DialogHeader>

          {selected ? (
            <div className="space-y-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <PostStatusBadge status={selected.status} />
                <span className="text-muted-foreground">
                  อัปเดต {formatDateTime(selected.updated_at)}
                </span>
              </div>

              <div className="space-y-1">
                <div className="text-muted-foreground text-xs">โพสต์</div>
                <div className="font-medium">{selected.post_title}</div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <div className="text-muted-foreground text-xs">เพจ</div>
                  <div className="font-medium">{selected.page_name}</div>
                  <div className="text-muted-foreground text-xs">{selected.facebook_page_id}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground text-xs">Facebook Post ID</div>
                  <div className="font-mono text-xs break-all">
                    {selected.facebook_post_id ?? "—"}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <div className="text-muted-foreground text-xs">Published at</div>
                  <div>{formatDateTime(selected.published_at)}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground text-xs">Retry</div>
                  <div>
                    attempts {selected.attempt_count}
                    {selected.next_attempt_at ? ` • next ${formatDateTime(selected.next_attempt_at)}` : ""}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-muted-foreground text-xs">Error</div>
                <div className="rounded-md border bg-muted/30 p-3 text-xs whitespace-pre-wrap">
                  {selected.error_message ?? "—"}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link href={`/posts`} className="text-sm underline underline-offset-4">
                  ไปหน้า Posts
                </Link>
                {selected.facebook_post_id ? (
                  <a
                    href={`https://www.facebook.com/${selected.facebook_post_id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm underline underline-offset-4"
                  >
                    เปิดบน Facebook
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setSelected(null)}>
              ปิด
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

