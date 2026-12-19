import { createBrowserClient } from "@supabase/ssr";

import { assertEnv } from "@/lib/env";

/**
 * Browser client — public anon key, runs in Client Components.
 * Used from Stage 3 for auth flows; SSR-safe, so it can be created per call.
 */
export function createClient() {
  return createBrowserClient(
    assertEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    assertEnv(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  );
}
