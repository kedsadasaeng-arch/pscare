import { NextResponse } from "next/server";

import { getFacebookPagesForUser } from "@/lib/services/facebook.service";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const pages = await getFacebookPagesForUser(user.id);

    return NextResponse.json({ data: pages });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load Facebook pages.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
