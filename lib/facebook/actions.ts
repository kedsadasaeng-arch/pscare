"use server";

import { revalidatePath } from "next/cache";

import { requireAuth } from "@/lib/auth/session";
import {
  disconnectFacebookAccount,
  refreshFacebookConnection,
} from "@/lib/services/facebook.service";

export async function syncFacebookPagesAction() {
  const session = await requireAuth();

  try {
    const result = await refreshFacebookConnection(session.userId);
    revalidatePath("/pages");
    return { success: true, syncedCount: result.syncedCount };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to sync pages.",
    };
  }
}

export async function disconnectFacebookAction() {
  const session = await requireAuth();

  try {
    await disconnectFacebookAccount(session.userId);
    revalidatePath("/pages");
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to disconnect.",
    };
  }
}
