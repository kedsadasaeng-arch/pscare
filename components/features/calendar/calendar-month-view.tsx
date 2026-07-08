"use client";

import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PostStatus } from "@/types";
import { PostStatusBadge } from "@/components/features/posts/post-status-badge";

type CalendarPostItem = {
  id: string;
  title: string;
  status: PostStatus;
  publish_at: string;
  updated_at: string;
};

type CalendarMonthViewProps = {
  monthKey: string; // YYYY-MM
  events: CalendarPostItem[];
  todayKey: string; // YYYY-MM-DD (local)
  prevMonthKey: string;
  nextMonthKey: string;
};

const weekDays = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function formatMonthTitle(monthKey: string) {
  const [y, m] = monthKey.split("-").map((v) => Number(v));
  const date = new Date(y, (m ?? 1) - 1, 1);
  return date.toLocaleDateString("th-TH", { year: "numeric", month: "long" });
}

function toLocalDayKey(iso: string) {
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function buildMonthGrid(monthKey: string) {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const monthIndex = Number(monthStr) - 1;

  const firstDay = new Date(year, monthIndex, 1);
  const startDow = firstDay.getDay(); // 0..6
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: Array<{ day: number | null; key: string | null }> = [];
  for (let i = 0; i < startDow; i += 1) {
    cells.push({ day: null, key: null });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
    cells.push({ day, key });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ day: null, key: null });
  }

  return cells;
}

export function CalendarMonthView({
  monthKey,
  events,
  todayKey,
  prevMonthKey,
  nextMonthKey,
}: CalendarMonthViewProps) {
  const eventsByDay = new Map<string, CalendarPostItem[]>();
  for (const event of events) {
    const dayKey = toLocalDayKey(event.publish_at);
    const list = eventsByDay.get(dayKey) ?? [];
    list.push(event);
    eventsByDay.set(dayKey, list);
  }
  for (const [dayKey, list] of eventsByDay.entries()) {
    list.sort((a, b) => a.publish_at.localeCompare(b.publish_at));
    eventsByDay.set(dayKey, list);
  }

  const grid = buildMonthGrid(monthKey);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{formatMonthTitle(monthKey)}</CardTitle>
        <div className="flex items-center gap-2">
          <Link
            href={`/calendar?month=${prevMonthKey}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← เดือนก่อน
          </Link>
          <Link
            href={`/calendar?month=${nextMonthKey}`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            เดือนถัดไป →
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((label) => (
            <div key={label} className="text-muted-foreground text-xs font-medium">
              {label}
            </div>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-2">
          {grid.map((cell, index) => {
            if (!cell.day || !cell.key) {
              return <div key={`empty-${index}`} className="min-h-24 rounded-md border bg-muted/20" />;
            }

            const dayEvents = eventsByDay.get(cell.key) ?? [];
            const isToday = cell.key === todayKey;

            return (
              <div
                key={cell.key}
                className={cn(
                  "min-h-24 rounded-md border p-2",
                  isToday && "border-primary/60 ring-1 ring-primary/30",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={cn("text-sm font-medium", isToday && "text-primary")}>
                    {cell.day}
                  </div>
                  {dayEvents.length > 0 ? (
                    <div className="text-muted-foreground text-xs">{dayEvents.length} รายการ</div>
                  ) : null}
                </div>

                <div className="mt-2 space-y-2">
                  {dayEvents.slice(0, 3).map((event) => (
                    <div key={event.id} className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <PostStatusBadge status={event.status} className="text-[10px]" />
                        <span className="text-muted-foreground text-[10px]">
                          {new Date(event.publish_at).toLocaleTimeString("th-TH", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="text-xs leading-snug line-clamp-2">{event.title}</div>
                    </div>
                  ))}
                  {dayEvents.length > 3 ? (
                    <div className="text-muted-foreground text-xs">
                      +{dayEvents.length - 3} รายการ
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

