import type { FacebookPageRecord } from "@/lib/facebook/types";
import { FACEBOOK_PAGE_SELECT } from "@/lib/facebook/constants";
import type { UpdateFacebookPageInput } from "@/lib/validations/facebook-page";
import { createClient } from "@/lib/supabase/server";

export type { FacebookPagesStats } from "@/lib/facebook/page-utils";
export { computeFacebookPagesStats } from "@/lib/facebook/page-utils";

export async function getFacebookPageById(userId: string, pageId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("facebook_pages")
    .select(FACEBOOK_PAGE_SELECT)
    .eq("user_id", userId)
    .eq("id", pageId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as FacebookPageRecord | null;
}

export async function updateFacebookPage(
  userId: string,
  pageId: string,
  input: UpdateFacebookPageInput,
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("facebook_pages")
    .update({
      is_active: input.is_active,
      notes: input.notes?.trim() || null,
      default_group_id: input.default_group_id ?? null,
      is_new: false,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("id", pageId)
    .select(FACEBOOK_PAGE_SELECT)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as FacebookPageRecord;
}

export async function dismissAllNewPages(userId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("facebook_pages")
    .update({
      is_new: false,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("is_new", true);

  if (error) {
    throw new Error(error.message);
  }
}
