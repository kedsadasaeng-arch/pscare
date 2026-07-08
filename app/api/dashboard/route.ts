import { NextResponse } from "next/server";

import { requireAuth } from "@/lib/auth/session";
import { getDashboardOverview } from "@/lib/services/dashboard.service";

export async function GET() {
  const session = await requireAuth();

  try {
    const data = await getDashboardOverview(session.userId);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "โหลด dashboard ไม่สำเร็จ";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
