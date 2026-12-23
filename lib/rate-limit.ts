/**
 * Rate limiting rules and pure helpers (Stage 5.2).
 *
 * Limits are fixed windows stored in the `rate_limits` table behind the
 * atomic `hit_rate_limit()` SQL function (see lib/rate-limit/store.ts). This
 * module has no server imports so the bucket keys and the in-memory fallback
 * can be unit-tested (tests/rate-limit.test.ts).
 */
export type RateLimitRule = { limit: number; windowSec: number };

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
};

/**
 * Plan (STAGES 5.2): `/api/events` and login attempts. `/api/suggest` is the
 * only other public endpoint (AGENTS §7), so the type-ahead gets a generous
 * per-IP limit too. Login is keyed by IP + email (10 tries / 10 min).
 */
export const RATE_LIMITS: Record<
  "events" | "login" | "suggest",
  RateLimitRule
> = {
  events: { limit: 30, windowSec: 60 },
  login: { limit: 10, windowSec: 600 },
  suggest: { limit: 60, windowSec: 60 },
};

/** Client IP from the proxy headers (Vercel sets x-forwarded-for); "unknown" otherwise. */
export function clientIp(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for") ?? "";
  const first = forwarded.split(",")[0]?.trim() ?? "";
  if (first !== "") return first;
  const real = headers.get("x-real-ip")?.trim() ?? "";
  return real !== "" ? real : "unknown";
}

/** Bucket key: `prefix:ip` or `prefix:ip:suffix` (the login email). */
export function rateLimitKey(
  prefix: string,
  ip: string,
  suffix?: string,
): string {
  const extra = (suffix ?? "").trim().toLowerCase();
  return extra === "" ? `${prefix}:${ip}` : `${prefix}:${ip}:${extra}`;
}

export type MemoryWindow = { hits: number; resetAt: number };

/** Fixed-window counter used when the database store is unavailable. */
export function hitMemoryWindow(
  store: Map<string, MemoryWindow>,
  key: string,
  rule: RateLimitRule,
  now: number = Date.now(),
): RateLimitResult {
  const windowMs = rule.windowSec * 1000;
  const existing = store.get(key);
  const entry =
    !existing || existing.resetAt <= now
      ? { hits: 0, resetAt: now + windowMs }
      : existing;
  entry.hits += 1;
  store.set(key, entry);
  // keep the fallback map bounded: drop windows that have already expired
  if (store.size > 500) {
    for (const [entryKey, value] of store) {
      if (value.resetAt <= now) store.delete(entryKey);
    }
  }
  return {
    allowed: entry.hits <= rule.limit,
    remaining: Math.max(rule.limit - entry.hits, 0),
    retryAfterSec: Math.max(Math.ceil((entry.resetAt - now) / 1000), 0),
  };
}
