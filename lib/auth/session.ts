import { redirect } from "next/navigation";

import {
  canAccessCabinet,
  homePathForRole,
  isAdminRole,
  isRole,
  isSuperadminRole,
  type Role,
} from "@/lib/auth";
import { adminNeedsTwoFactor, type MfaLevel } from "@/lib/auth/mfa";
import { createClient } from "@/lib/supabase/server";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  /** Assurance level of the session JWT (aal2 = password + TOTP, Stage 5.1). */
  aal: MfaLevel;
};

/**
 * Current signed-in user + profile role, or null.
 * `auth.getUser()` checks the JWT with Supabase Auth (never trust
 * `getSession()` on the server); the profile row is read through RLS
 * (`profiles_select_own`). Fails closed: no profile or unknown role → null.
 */
export async function getAuthUser(): Promise<AuthUser | null> {
  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (profileError || !profile || !isRole(profile.role)) return null;

  // Authenticator assurance level from the session JWT (`aal` claim). Fails
  // closed: anything other than aal2 is treated as aal1 (password only).
  const { data: level } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const aal: MfaLevel = level?.currentLevel === "aal2" ? "aal2" : "aal1";

  return {
    id: auth.user.id,
    email: auth.user.email ?? "",
    fullName: (profile.full_name as string | null) ?? "",
    role: profile.role,
    aal,
  };
}

/** Guard for guarded layouts/pages: signed-in user, or redirect to /login. */
export async function requireUser(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Guard for admin Server Actions: only superadmin / content_manager. Anyone
 * else is sent to /login; admins with a password-only session (aal1) are sent
 * to /2fa first (Stage 5.1). RLS stays the second layer for the actual write.
 */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user || !isAdminRole(user.role)) redirect("/login");
  if (adminNeedsTwoFactor(user.role, user.aal)) redirect("/2fa");
  return user;
}

/**
 * Guard for user/role management actions: superadmin only. Anonymous →
 * /login, other admins → /admin, aal1 admins → /2fa.
 */
export async function requireSuperadmin(): Promise<AuthUser> {
  const user = await requireUser();
  if (!isSuperadminRole(user.role)) redirect("/admin");
  if (adminNeedsTwoFactor(user.role, user.aal)) redirect("/2fa");
  return user;
}

/**
 * Guard for tenant cabinet pages/actions: signed-in tenant only. Anonymous →
 * /login, other roles → their own area.
 */
export async function requireTenant(): Promise<AuthUser> {
  const user = await requireUser();
  if (!canAccessCabinet(user.role)) redirect(homePathForRole(user.role));
  return user;
}
