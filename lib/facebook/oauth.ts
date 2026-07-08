import {
  FACEBOOK_GRAPH_BASE_URL,
  FACEBOOK_OAUTH_URL,
  FACEBOOK_SCOPES,
  getFacebookConfig,
  getFacebookPageFields,
} from "@/lib/facebook/config";
import type {
  FacebookGraphError,
  FacebookPage,
  FacebookTokenResponse,
  FacebookUser,
} from "@/lib/facebook/types";

async function parseGraphResponse<T extends object>(response: Response): Promise<T> {
  const data: unknown = await response.json();

  if (
    !response.ok ||
    (typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof (data as FacebookGraphError).error?.message === "string")
  ) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof (data as FacebookGraphError).error?.message === "string"
        ? (data as FacebookGraphError).error.message
        : `Facebook API error (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}

export function buildFacebookOAuthUrl(state: string) {
  const { appId, redirectUri } = getFacebookConfig();

  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    scope: FACEBOOK_SCOPES.join(","),
    state,
    response_type: "code",
  });

  return `${FACEBOOK_OAUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string) {
  const { appId, appSecret, redirectUri } = getFacebookConfig();

  const params = new URLSearchParams({
    client_id: appId,
    client_secret: appSecret,
    redirect_uri: redirectUri,
    code,
  });

  const response = await fetch(`${FACEBOOK_GRAPH_BASE_URL}/oauth/access_token?${params.toString()}`, {
    cache: "no-store",
  });

  return parseGraphResponse<FacebookTokenResponse>(response);
}

export async function exchangeForLongLivedToken(shortLivedToken: string) {
  const { appId, appSecret } = getFacebookConfig();

  const params = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: appId,
    client_secret: appSecret,
    fb_exchange_token: shortLivedToken,
  });

  const response = await fetch(`${FACEBOOK_GRAPH_BASE_URL}/oauth/access_token?${params.toString()}`, {
    cache: "no-store",
  });

  return parseGraphResponse<FacebookTokenResponse>(response);
}

export async function getFacebookUser(accessToken: string) {
  const params = new URLSearchParams({
    fields: "id,name",
    access_token: accessToken,
  });

  const response = await fetch(`${FACEBOOK_GRAPH_BASE_URL}/me?${params.toString()}`, {
    cache: "no-store",
  });

  return parseGraphResponse<FacebookUser>(response);
}

async function fetchAllPages<T>(initialUrl: string): Promise<T[]> {
  const items: T[] = [];
  let nextUrl: string | null = initialUrl;

  while (nextUrl) {
    const response: Response = await fetch(nextUrl, { cache: "no-store" });
    const data = await parseGraphResponse<{ data: T[]; paging?: { next?: string } }>(response);
    items.push(...(data.data ?? []));
    nextUrl = data.paging?.next ?? null;
  }

  return items;
}

async function getFacebookBusinesses(accessToken: string) {
  try {
    const params = new URLSearchParams({
      fields: "id,name",
      access_token: accessToken,
      limit: "100",
    });

    return await fetchAllPages<{ id: string; name?: string }>(
      `${FACEBOOK_GRAPH_BASE_URL}/me/businesses?${params.toString()}`,
    );
  } catch {
    // business_management may be missing or denied — keep personal pages only
    return [];
  }
}

async function getBusinessOwnedPageIds(businessId: string, accessToken: string) {
  const pageIds = new Set<string>();

  const endpoints = ["owned_pages", "client_pages"] as const;

  for (const endpoint of endpoints) {
    try {
      const params = new URLSearchParams({
        fields: "id,name",
        access_token: accessToken,
        limit: "100",
      });

      const pages = await fetchAllPages<{ id: string; name?: string }>(
        `${FACEBOOK_GRAPH_BASE_URL}/${businessId}/${endpoint}?${params.toString()}`,
      );

      for (const page of pages) {
        pageIds.add(page.id);
      }
    } catch {
      // Some businesses only expose one of these edges
    }
  }

  return [...pageIds];
}

async function getPageDetails(pageId: string, accessToken: string) {
  const params = new URLSearchParams({
    fields: getFacebookPageFields(),
    access_token: accessToken,
  });

  const response = await fetch(`${FACEBOOK_GRAPH_BASE_URL}/${pageId}?${params.toString()}`, {
    cache: "no-store",
  });

  return parseGraphResponse<FacebookPage>(response);
}

export async function getFacebookPages(accessToken: string) {
  const pagesById = new Map<string, FacebookPage>();

  // 1) Personal / classic admin pages
  const params = new URLSearchParams({
    fields: getFacebookPageFields(),
    access_token: accessToken,
    limit: "100",
  });

  const personalPages = await fetchAllPages<FacebookPage>(
    `${FACEBOOK_GRAPH_BASE_URL}/me/accounts?${params.toString()}`,
  );

  for (const page of personalPages) {
    pagesById.set(page.id, page);
  }

  // 2) Business-owned / client pages that may not appear in /me/accounts
  const businesses = await getFacebookBusinesses(accessToken);

  for (const business of businesses) {
    const ownedPageIds = await getBusinessOwnedPageIds(business.id, accessToken);

    for (const pageId of ownedPageIds) {
      if (pagesById.has(pageId)) {
        continue;
      }

      try {
        const page = await getPageDetails(pageId, accessToken);
        if (page.access_token) {
          pagesById.set(page.id, page);
        }
      } catch {
        // Skip pages where user token cannot fetch page token / details
      }
    }
  }

  return [...pagesById.values()];
}

export async function debugAccessToken(accessToken: string) {
  const { appId, appSecret } = getFacebookConfig();
  const appToken = `${appId}|${appSecret}`;

  const params = new URLSearchParams({
    input_token: accessToken,
    access_token: appToken,
  });

  const response = await fetch(`${FACEBOOK_GRAPH_BASE_URL}/debug_token?${params.toString()}`, {
    cache: "no-store",
  });

  return parseGraphResponse<{
    data: {
      is_valid: boolean;
      expires_at?: number;
      data_access_expires_at?: number;
    };
  }>(response);
}
