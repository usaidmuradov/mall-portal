"use server";

import { redirect } from "next/navigation";

import { homePathForRole, loginSchema } from "@/lib/auth";
import { getAuthUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: "" | "invalid" | "input" };

/**
 * Sign in with email + password (Supabase Auth). @supabase/ssr writes the
 * session into httpOnly cookies, so the next request is signed in.
 * The message never says which field was wrong (no account probing).
 */
export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "input" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "invalid" };

  // Role decides the landing page: admins → /admin, tenants → /kabinet.
  const user = await getAuthUser();
  redirect(user ? homePathForRole(user.role) : "/");
}

/** Sign out and return to the public home page. */
export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
