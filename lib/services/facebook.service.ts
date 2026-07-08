import {
  debugAccessToken,
  exchangeCodeForToken,
  exchangeForLongLivedToken,
  getFacebookPages,
  getFacebookUser,
} from "@/lib/facebook/graph";
import { FACEBOOK_PAGE_SELECT } from "@/lib/facebook/constants";
import type {
  FacebookConnectionRecord,
  FacebookPageRecord,
} from "@/lib/facebook/types";
import { createClient } from "@/lib/supabase/server";
import type { TokenStatus } from "@/types";

function getTokenExpiresAt(expiresIn?: number) {
  if (!expiresIn) {
    return null;
  }

  return new Date(Date.now() + expiresIn * 1000).toISOString();
}

export async function getFacebookConnection(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("facebook_connections")
    .select(
      "id, user_id, facebook_user_id, facebook_user_name, token_expires_at, token_status, connected_at, updated_at",
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as FacebookConnectionRecord | null;
}

export async function getFacebookPagesForUser(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("facebook_pages")
    .select(FACEBOOK_PAGE_SELECT)
    .eq("user_id", userId)
    .order("page_name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as FacebookPageRecord[];
}

export async function connectFacebookAccount(userId: string, code: string) {
  const shortToken = await exchangeCodeForToken(code);
  const longToken = await exchangeForLongLivedToken(shortToken.access_token);
  const facebookUser = await getFacebookUser(longToken.access_token);

  const supabase = await createClient();
  const tokenExpiresAt = getTokenExpiresAt(longToken.expires_in);

  const { data: connection, error: connectionError } = await supabase
    .from("facebook_connections")
    .upsert(
      {
        user_id: userId,
        facebook_user_id: facebookUser.id,
        facebook_user_name: facebookUser.name,
        access_token: longToken.access_token,
        token_expires_at: tokenExpiresAt,
        token_status: "active" as TokenStatus,
        connected_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    )
    .select("id")
    .single();

  if (connectionError || !connection) {
    throw new Error(connectionError?.message ?? "Failed to save Facebook connection.");
  }

  const syncedCount = await syncFacebookPages(userId, connection.id, longToken.access_token);

  return {
    connectionId: connection.id,
    facebookUserName: facebookUser.name,
    syncedCount,
  };
}

export async function syncFacebookPages(
  userId: string,
  connectionId: string,
  accessToken: string,
) {
  const supabase = await createClient();
  const remotePages = await getFacebookPages(accessToken);

  const { data: existingPages, error: existingError } = await supabase
    .from("facebook_pages")
    .select("facebook_page_id")
    .eq("connection_id", connectionId);

  if (existingError) {
    throw new Error(existingError.message);
  }

  const existingPageIds = new Set(
    (existingPages ?? []).map((page) => page.facebook_page_id as string),
  );
  const remotePageIds = new Set(remotePages.map((page) => page.id));

  if (remotePages.length === 0) {
    return 0;
  }

  const upsertPayload = remotePages.map((page) => ({
    connection_id: connectionId,
    user_id: userId,
    facebook_page_id: page.id,
    page_name: page.name,
    category: page.category ?? null,
    picture_url: page.picture?.data?.url ?? null,
    fan_count: page.fan_count ?? null,
    access_token: page.access_token,
    token_status: "active" as TokenStatus,
    is_active: true,
    is_new: !existingPageIds.has(page.id),
    updated_at: new Date().toISOString(),
  }));

  const { error: upsertError } = await supabase
    .from("facebook_pages")
    .upsert(upsertPayload, { onConflict: "connection_id,facebook_page_id" });

  if (upsertError) {
    throw new Error(upsertError.message);
  }

  const removedPageIds = [...existingPageIds].filter((pageId) => !remotePageIds.has(pageId));

  if (removedPageIds.length > 0) {
    await supabase
      .from("facebook_pages")
      .update({
        token_status: "invalid" as TokenStatus,
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq("connection_id", connectionId)
      .in("facebook_page_id", removedPageIds);
  }

  await supabase
    .from("facebook_connections")
    .update({
      token_status: "active" as TokenStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", connectionId);

  return remotePages.length;
}

export async function refreshFacebookConnection(userId: string) {
  const supabase = await createClient();

  const { data: connection, error } = await supabase
    .from("facebook_connections")
    .select("id, access_token")
    .eq("user_id", userId)
    .single();

  if (error || !connection) {
    throw new Error("Facebook connection not found.");
  }

  try {
    const debug = await debugAccessToken(connection.access_token as string);

    if (!debug.data.is_valid) {
      await supabase
        .from("facebook_connections")
        .update({
          token_status: "invalid" as TokenStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", connection.id);

      throw new Error("Facebook token is invalid. Please reconnect.");
    }

    const syncedCount = await syncFacebookPages(
      userId,
      connection.id as string,
      connection.access_token as string,
    );

    return { syncedCount };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to refresh Facebook token.";
    throw new Error(message);
  }
}

export async function disconnectFacebookAccount(userId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from("facebook_connections").delete().eq("user_id", userId);

  if (error) {
    throw new Error(error.message);
  }
}

export function isTokenExpiringSoon(tokenExpiresAt: string | null, days = 10) {
  if (!tokenExpiresAt) {
    return false;
  }

  const expiresAt = new Date(tokenExpiresAt).getTime();
  const threshold = Date.now() + days * 24 * 60 * 60 * 1000;

  return expiresAt <= threshold;
}
