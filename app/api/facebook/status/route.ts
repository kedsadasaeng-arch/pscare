import { NextResponse } from "next/server";

import {
  getFacebookConnection,
  getFacebookPagesForUser,
  isTokenExpiringSoon,
} from "@/lib/services/facebook.service";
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

    const connection = await getFacebookConnection(user.id);
    const pages = connection ? await getFacebookPagesForUser(user.id) : [];

    return NextResponse.json({
      connected: Boolean(connection),
      connection: connection
        ? {
            facebookUserId: connection.facebook_user_id,
            facebookUserName: connection.facebook_user_name,
            tokenStatus: connection.token_status,
            tokenExpiresAt: connection.token_expires_at,
            tokenExpiringSoon: isTokenExpiringSoon(connection.token_expires_at),
            connectedAt: connection.connected_at,
          }
        : null,
      pages: {
        total: pages.length,
        active: pages.filter((page) => page.is_active).length,
        new: pages.filter((page) => page.is_new).length,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load Facebook status.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
