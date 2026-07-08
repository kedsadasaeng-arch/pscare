import { NextRequest, NextResponse } from "next/server";

import { FACEBOOK_GRAPH_BASE_URL } from "@/lib/facebook/config";
import type { FacebookGraphError } from "@/lib/facebook/types";
import { createClient } from "@/lib/supabase/server";

async function parseGraphResponse<T extends object>(response: Response): Promise<T> {
  const data: unknown = await response.json();

  if (
    !response.ok ||
    (typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof (data as FacebookGraphError).error?.message === "string")
  ) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      "error" in data &&
      typeof (data as FacebookGraphError).error?.message === "string"
        ? (data as FacebookGraphError).error.message
        : `Facebook API error (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}

export async function GET(request: NextRequest) {
  try {
    const url = request.nextUrl.searchParams.get("url");
    if (!url) {
      return NextResponse.json({ error: "Missing url query param" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: connection, error } = await supabase
      .from("facebook_connections")
      .select("access_token")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!connection) return NextResponse.json({ error: "No Facebook connection" }, { status: 400 });

    const accessToken = String(connection.access_token);

    // 1) Resolve page id from URL
    const resolveParams = new URLSearchParams({
      id: url,
      access_token: accessToken,
    });
    const resolved = await parseGraphResponse<{ id: string }>(
      await fetch(`${FACEBOOK_GRAPH_BASE_URL}/?${resolveParams.toString()}`, { cache: "no-store" }),
    );

    // 2) Try to read page + access_token
    const pageParams = new URLSearchParams({
      fields: "id,name,access_token",
      access_token: accessToken,
    });
    const page = await parseGraphResponse<{ id: string; name?: string; access_token?: string }>(
      await fetch(`${FACEBOOK_GRAPH_BASE_URL}/${resolved.id}?${pageParams.toString()}`, {
        cache: "no-store",
      }),
    );

    return NextResponse.json({
      ok: true,
      input: { url },
      resolved,
      page: {
        id: page.id,
        name: page.name ?? null,
        has_access_token: Boolean(page.access_token),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Debug failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

