import "server-only";

import { createClient } from "@supabase/supabase-js";

import { assertEnv } from "@/lib/env";

/**
 * Service-role client — bypasses RLS. Server only: importing this from a
 * Client Component fails the build on purpose.
 * Use it only where a trusted server action must write (e.g. `events`, `audit_log`).
 */
export function createAdminClient() {
  return createClient(
    assertEnv("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    assertEnv("SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY),
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
