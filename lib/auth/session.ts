import { redirect } from "next/navigation";

import { canAccessPath } from "@/lib/auth/rbac";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import type { UserRole } from "@/types";

export type AuthSession = {
  userId: string;
  email: string;
  profile: Profile;
};

export async function getSession(): Promise<AuthSession | null> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  if (!profile.is_active) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? profile.email,
    profile,
  };
}

export async function requireAuth(): Promise<AuthSession> {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function requireRole(roles: UserRole[]): Promise<AuthSession> {
  const session = await requireAuth();

  if (!roles.includes(session.profile.role)) {
    redirect("/dashboard");
  }

  return session;
}

export async function requirePathAccess(pathname: string): Promise<AuthSession> {
  const session = await requireAuth();

  if (!canAccessPath(session.profile.role, pathname)) {
    redirect("/dashboard");
  }

  return session;
}
