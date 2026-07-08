import type { NextRequest } from "next/server";

function getCronSecretFromRequest(request: NextRequest) {
  const headerSecret = request.headers.get("x-cron-secret");
  if (headerSecret) return headerSecret;

  const auth = request.headers.get("authorization");
  if (!auth) return null;

  const match = auth.match(/^Bearer\s+(.+)$/i);
  return match?.[1] ?? null;
}

export function assertCronAuthorized(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  if (!expected) {
    throw new Error("Missing CRON_SECRET");
  }

  const got = getCronSecretFromRequest(request);
  if (!got || got !== expected) {
    throw new Error("Unauthorized");
  }
}

