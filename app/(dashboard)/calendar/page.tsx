import { DashboardHeader } from "@/components/features/layout/dashboard-header";
import { CalendarMonthView } from "@/components/features/calendar/calendar-month-view";
import { requireAuth } from "@/lib/auth/session";
import { getCalendarPostsForRange } from "@/lib/services/calendar.service";

function pad2(value: number) {
  return String(value).padStart(2, "0");
}

function parseMonthKey(value: string | undefined) {
  if (!value) return null;
  const match = value.match(/^(\d{4})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return null;
  return { year, month };
}

function monthKeyFromDate(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

function addMonths(year: number, month: number, delta: number) {
  const date = new Date(year, month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireAuth();
  const params = (await searchParams) ?? {};

  const monthParam = Array.isArray(params.month) ? params.month[0] : params.month;
  const parsed = parseMonthKey(monthParam);
  const baseDate = parsed ? new Date(parsed.year, parsed.month - 1, 1) : new Date();
  const monthKey = monthKeyFromDate(baseDate);

  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 1, 0, 0, 0, 0);

  const events = await getCalendarPostsForRange(
    session.userId,
    start.toISOString(),
    end.toISOString(),
  );

  const prev = addMonths(baseDate.getFullYear(), baseDate.getMonth() + 1, -1);
  const next = addMonths(baseDate.getFullYear(), baseDate.getMonth() + 1, 1);

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;

  return (
    <>
      <DashboardHeader title="Calendar" description="ปฏิทินโพสต์รายเดือน" />
      <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
        <CalendarMonthView
          monthKey={monthKey}
          events={events}
          todayKey={todayKey}
          prevMonthKey={`${prev.year}-${pad2(prev.month)}`}
          nextMonthKey={`${next.year}-${pad2(next.month)}`}
        />
      </div>
    </>
  );
}
