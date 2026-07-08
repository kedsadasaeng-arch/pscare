export const FACEBOOK_GRAPH_VERSION = "v21.0";
export const FACEBOOK_GRAPH_BASE_URL = `https://graph.facebook.com/${FACEBOOK_GRAPH_VERSION}`;
export const FACEBOOK_OAUTH_URL = `https://www.facebook.com/${FACEBOOK_GRAPH_VERSION}/dialog/oauth`;

export const FACEBOOK_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  // Required to discover Business-owned pages that may not appear in /me/accounts
  "business_management",
] as const;

export const FACEBOOK_OAUTH_STATE_COOKIE = "fb_oauth_state";

export function getFacebookConfig() {
  const appId = process.env.FACEBOOK_APP_ID;
  const appSecret = process.env.FACEBOOK_APP_SECRET;
  const redirectUri =
    process.env.FACEBOOK_REDIRECT_URI ??
    `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/api/facebook/callback`;

  if (!appId || !appSecret) {
    throw new Error("Missing FACEBOOK_APP_ID or FACEBOOK_APP_SECRET environment variables.");
  }

  return {
    appId,
    appSecret,
    redirectUri,
  };
}

export function getFacebookPageFields() {
  return "id,name,category,picture{url},fan_count,access_token";
}
