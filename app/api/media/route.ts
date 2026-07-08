import { NextResponse } from "next/server";

import {
  computeMediaFolders,
  computeMediaStats,
  getMediaForUser,
  registerMedia,
} from "@/lib/services/media.service";
import { createClient } from "@/lib/supabase/server";
import { registerMediaSchema } from "@/lib/validations/media";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const folder = searchParams.get("folder") ?? undefined;
    const items = await getMediaForUser(user.id, folder ?? undefined);

    return NextResponse.json({
      data: items,
      stats: computeMediaStats(items),
      folders: computeMediaFolders(items),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch media.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = registerMediaSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 },
      );
    }

    const media = await registerMedia(user.id, parsed.data);

    return NextResponse.json({ data: media }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to register media.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
