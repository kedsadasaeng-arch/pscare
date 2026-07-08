import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { FACEBOOK_OAUTH_STATE_COOKIE } from "@/lib/facebook/config";
import { connectFacebookAccount } from "@/lib/services/facebook.service";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (error) {
    const message = errorDescription ?? error;
    return NextResponse.redirect(`${appUrl}/pages?error=${encodeURIComponent(message)}`);
  }

  if (!code || !state) {
    return NextResponse.redirect(`${appUrl}/pages?error=missing_oauth_code`);
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get(FACEBOOK_OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(FACEBOOK_OAUTH_STATE_COOKIE);

  if (!savedState || savedState !== state) {
    return NextResponse.redirect(`${appUrl}/pages?error=invalid_oauth_state`);
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(`${appUrl}/login?redirectTo=/pages`);
    }

    const result = await connectFacebookAccount(user.id, code);

    return NextResponse.redirect(
      `${appUrl}/pages?connected=1&pages=${result.syncedCount}&name=${encodeURIComponent(result.facebookUserName)}`,
    );
  } catch (callbackError) {
    const message =
      callbackError instanceof Error ? callbackError.message : "facebook_connect_failed";
    return NextResponse.redirect(`${appUrl}/pages?error=${encodeURIComponent(message)}`);
  }
}
