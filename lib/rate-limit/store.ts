import "server-only";

import {
  hitMemoryWindow,
  type MemoryWindow,
  type RateLimitResult,
  type RateLimitRule,
} from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Count one hit for `key` in a fixed window (Stage 5.2).
 *
 * The durable counter lives in the `rate_limits` table behind the atomic
 * `hit_rate_limit()` SQL function, called with the service-role client — RLS
 * is enabled with no policies and anon/authenticated lost their grants, so
 * only the server can touch it. If the store is unreachable (migration not
 * applied yet, network error) the call falls back to a per-instance in-memory
 * window and retries the database again after a minute: a limiter outage must
 * not take the endpoint down. On Vercel the fallback is per lambda instance,
 * so the database path is the real guard.
 */
const memory = new Map<string, MemoryWindow>();
let storeUnavailableUntil = 0;

export async function hitRateLimit(
  key: string,
  rule: RateLimitRule,
): Promise<RateLimitResult> {
  if (Date.now() >= storeUnavailableUntil) {
    try {
      const admin = createAdminClient();
      const { data, error } = await admin.rpc("hit_rate_limit", {
        p_key: key,
        p_limit: rule.limit,
        p_window_seconds: rule.windowSec,
      });
      if (error) throw error;
      const row = (Array.isArray(data) ? data[0] : data) as
        | { allowed?: boolean; remaining?: number; retry_after?: number }
        | undefined;
      if (!row || typeof row.allowed !== "boolean") {
        throw new Error("empty hit_rate_limit response");
      }
      return {
        allowed: row.allowed,
        remaining: typeof row.remaining === "number" ? row.remaining : 0,
        retryAfterSec:
          typeof row.retry_after === "number"
            ? row.retry_after
            : rule.windowSec,
      };
    } catch (error) {
      storeUnavailableUntil = Date.now() + 60_000;
      console.warn(
        "rate limit store unavailable, using in-memory window:",
        error instanceof Error ? error.message : error,
      );
    }
  }
  return hitMemoryWindow(memory, key, rule);
}
