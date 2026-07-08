import { NextResponse } from "next/server";

import { APP_NAME } from "@/lib/constants";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: APP_NAME,
    phase: "Phase 1 — Project Setup",
    timestamp: new Date().toISOString(),
  });
}
