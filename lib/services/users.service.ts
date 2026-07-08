import type { Profile } from "@/types/database";
import type { UserRole } from "@/types";
import { createClient } from "@/lib/supabase/server";

export async function getProfilesForAdmin() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Profile[];
}

export async function updateUserProfileAdmin(
  profileId: string,
  input: { role?: UserRole; is_active?: boolean; full_name?: string | null },
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .update({
      role: input.role,
      is_active: input.is_active,
      full_name: input.full_name,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profileId)
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Profile;
}

