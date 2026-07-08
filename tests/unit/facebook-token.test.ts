import { describe, expect, it } from "vitest";

import { isTokenExpiringSoon } from "@/lib/services/facebook.service";

describe("facebook token expiry helper", () => {
  it("returns false when token_expires_at is null", () => {
    expect(isTokenExpiringSoon(null)).toBe(false);
  });

  it("detects expiring soon", () => {
    const inTwoDays = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    expect(isTokenExpiringSoon(inTwoDays, 10)).toBe(true);
  });

  it("detects not expiring soon", () => {
    const inThirtyDays = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    expect(isTokenExpiringSoon(inThirtyDays, 10)).toBe(false);
  });
});

