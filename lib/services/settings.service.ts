import {
  getFacebookConnection,
  getFacebookPagesForUser,
  isTokenExpiringSoon,
} from "@/lib/services/facebook.service";
import { getProfilesForAdmin } from "@/lib/services/users.service";
import type { Profile } from "@/types/database";
import type { TokenStatus } from "@/types";

export type TokenAlertItem = {
  id: string;
  page_name: string;
  picture_url: string | null;
  token_status: TokenStatus;
  is_active: boolean;
  updated_at: string;
};

export type SettingsOverview = {
  facebook: {
    connected: boolean;
    tokenExpiringSoon: boolean;
  };
  tokenAlerts: {
    total: number;
    items: TokenAlertItem[];
  };
  users?: {
    profiles: Profile[];
  };
};

export async function getSettingsOverview(
  userId: string,
  includeUsers: boolean,
): Promise<SettingsOverview> {
  const connection = await getFacebookConnection(userId);
  const pages = connection ? await getFacebookPagesForUser(userId) : [];

  const tokenAlerts: TokenAlertItem[] = pages
    .filter((page) => page.token_status !== "active" || !page.is_active)
    .map((page) => ({
      id: page.id,
      page_name: page.page_name,
      picture_url: page.picture_url,
      token_status: page.token_status,
      is_active: page.is_active,
      updated_at: page.updated_at,
    }))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 30);

  const overview: SettingsOverview = {
    facebook: {
      connected: Boolean(connection),
      tokenExpiringSoon: connection ? isTokenExpiringSoon(connection.token_expires_at) : false,
    },
    tokenAlerts: {
      total: tokenAlerts.length,
      items: tokenAlerts,
    },
  };

  if (includeUsers) {
    // Make sure the current user can actually read users via RLS (super admin policy).
    // This select is intentionally done via the normal server client, not service role.
    const profiles = await getProfilesForAdmin();
    overview.users = { profiles };
  }

  return overview;
}

