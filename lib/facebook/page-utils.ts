import type { FacebookPageRecord } from "@/lib/facebook/types";
import type { TokenStatus } from "@/types";

export type FacebookPagesStats = {
  total: number;
  active: number;
  inactive: number;
  newCount: number;
  tokenActive: number;
  tokenIssues: number;
};

export function computeFacebookPagesStats(pages: FacebookPageRecord[]): FacebookPagesStats {
  return {
    total: pages.length,
    active: pages.filter((page) => page.is_active).length,
    inactive: pages.filter((page) => !page.is_active).length,
    newCount: pages.filter((page) => page.is_new).length,
    tokenActive: pages.filter((page) => page.token_status === "active").length,
    tokenIssues: pages.filter((page) => page.token_status !== "active").length,
  };
}

export function getTokenStatusLabel(status: TokenStatus) {
  const labels: Record<TokenStatus, string> = {
    active: "Active",
    expired: "Expired",
    invalid: "Invalid",
  };

  return labels[status];
}
