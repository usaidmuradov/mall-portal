"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { homePathForRole, loginSchema } from "@/lib/auth";
import { getAuthUser } from "@/lib/auth/session";
import { clientIp, RATE_LIMITS, rateLimitKey } from "@/lib/rate-limit";
import { hitRateLimit } from "@/lib/rate-limit/store";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: "" | "invalid" | "input" | "rate_limited" };

/**
 * Sign in with email + password (Supabase Auth). @supabase/ssr writes the
 * session cookies, so the next request is signed in (JS-readable by design of
 * @supabase/ssr — see docs/SECURITY_REVIEW.md).
 * The message never says which field was wrong (no account probing).
 * Rate limited since Stage 5.2: 10 attempts / 10 min per IP + email.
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

  const limit = await hitRateLimit(
    rateLimitKey("login", clientIp(await headers()), parsed.data.email),
    RATE_LIMITS.login,
  );
  if (!limit.allowed) return { error: "rate_limited" };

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
