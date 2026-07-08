import { NextRequest, NextResponse } from "next/server";

import { claimDueScheduledPosts } from "@/lib/services/scheduler.service";
import { assertCronAuthorized } from "@/lib/cron/auth";

async function runScheduler(request: NextRequest) {
  assertCronAuthorized(request);

  const batchSizeParam = request.nextUrl.searchParams.get("batchSize");
  const batchSize = batchSizeParam ? Number(batchSizeParam) : 25;
  const safeBatchSize =
    Number.isFinite(batchSize) && batchSize > 0 ? Math.min(Math.floor(batchSize), 250) : 25;

  const claimed = await claimDueScheduledPosts(safeBatchSize);

  return NextResponse.json({
    ok: true,
    phase: "Phase 9 — Scheduler",
    claimed_count: claimed.length,
    claimed,
    timestamp: new Date().toISOString(),
  });
}

export async function GET(request: NextRequest) {
  try {
    return await runScheduler(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Scheduler failed";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
