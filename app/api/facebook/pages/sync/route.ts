import { NextResponse } from "next/server";

import { refreshFacebookConnection } from "@/lib/services/facebook.service";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await refreshFacebookConnection(user.id);

    return NextResponse.json({
      message: "Synced Facebook pages successfully.",
      syncedCount: result.syncedCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to sync Facebook pages.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
