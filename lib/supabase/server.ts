import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { assertEnv } from "@/lib/env";

/**
 * Server client for Server Components, Route Handlers and Server Actions.
 * Reads the session from the auth cookies, so create it per request (never cache it).
 * Note: @supabase/ssr keeps these cookies JS-readable (httpOnly: false) because
 * the browser client refreshes/uses the session too — see docs/SECURITY_REVIEW.md.
 * With the anon key it only sees what the RLS policies allow (Stage 1: read-only).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    assertEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    assertEnv(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components cannot set cookies. Session refresh belongs to
            // the middleware (added in Stage 3), so this is safe to ignore.
          }
        },
      },
    },
  );
}
