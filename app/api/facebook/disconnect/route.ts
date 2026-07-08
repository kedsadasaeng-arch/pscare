import { NextResponse } from "next/server";

import { disconnectFacebookAccount } from "@/lib/services/facebook.service";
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

    await disconnectFacebookAccount(user.id);

    return NextResponse.json({ message: "Disconnected Facebook successfully." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to disconnect Facebook.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
