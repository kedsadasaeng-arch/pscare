import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { appUrl, withBasePath } from "@/lib/app-url";
import { FACEBOOK_OAUTH_STATE_COOKIE } from "@/lib/facebook/config";
import { buildFacebookOAuthUrl } from "@/lib/facebook/graph";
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

    const state = randomBytes(24).toString("hex");
    const cookieStore = await cookies();

    cookieStore.set(FACEBOOK_OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 10,
      path: withBasePath("/") || "/",
    });

    const oauthUrl = buildFacebookOAuthUrl(state);
    return NextResponse.redirect(oauthUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to start Facebook OAuth.";
    return NextResponse.redirect(
      appUrl(`/pages?error=${encodeURIComponent(message)}`),
    );
  }
}
