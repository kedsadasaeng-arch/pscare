import { NextResponse } from "next/server";

import { getFacebookPages } from "@/lib/facebook/graph";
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

    const { data: connection, error } = await supabase
      .from("facebook_connections")
      .select("access_token, facebook_user_name, facebook_user_id, updated_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!connection) {
      return NextResponse.json({ error: "No Facebook connection" }, { status: 400 });
    }

    const pages = await getFacebookPages(connection.access_token as string);

    // Also include known missing page names for quick check
    const names = pages.map((p) => p.name);
    const missingHints = ["ชัยภูมิ", "chaiyaphum", "homehealthcare", "โฮมแคร์", "ดูแลผู้สูงอายุ"];

    return NextResponse.json({
      connectedUser: {
        facebookUserName: connection.facebook_user_name,
        facebookUserId: connection.facebook_user_id,
        updatedAt: connection.updated_at,
      },
      count: pages.length,
      matchedHints: missingHints.filter((hint) =>
        names.some((name) => name.toLowerCase().includes(hint.toLowerCase())),
      ),
      pages: pages.map((p) => ({ id: p.id, name: p.name })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch raw Facebook pages.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

