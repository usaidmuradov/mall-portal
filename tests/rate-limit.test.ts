import { describe, expect, it } from "vitest";

import {
  clientIp,
  hitMemoryWindow,
  RATE_LIMITS,
  rateLimitKey,
  type MemoryWindow,
  type RateLimitRule,
} from "@/lib/rate-limit";

describe("clientIp & rateLimitKey", () => {
  it("takes the first hop of x-forwarded-for, then x-real-ip, else unknown", () => {
    expect(
      clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })),
    ).toBe("203.0.113.7");
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.4" }))).toBe(
      "198.51.100.4",
    );
    expect(clientIp(new Headers())).toBe("unknown");
  });

  it("builds bucket keys and lower-cases the email suffix", () => {
    expect(rateLimitKey("events", "203.0.113.7")).toBe("events:203.0.113.7");
    expect(
      rateLimitKey("login", "203.0.113.7", "  Admin@NewMall.uz "),
    ).toBe("login:203.0.113.7:admin@newmall.uz");
    expect(rateLimitKey("login", "203.0.113.7", "")).toBe(
      "login:203.0.113.7",
    );
  });

  it("keeps the Stage 5.2 rules at the documented values", () => {
    expect(RATE_LIMITS.events).toEqual({ limit: 30, windowSec: 60 });
    expect(RATE_LIMITS.login).toEqual({ limit: 10, windowSec: 600 });
    expect(RATE_LIMITS.suggest).toEqual({ limit: 60, windowSec: 60 });
  });
});

describe("hitMemoryWindow (fallback fixed window)", () => {
  const rule: RateLimitRule = { limit: 3, windowSec: 60 };

  it("allows up to the limit, then blocks with a retry-after", () => {
    const store = new Map<string, MemoryWindow>();
    const t0 = 1_000_000;
    expect(hitMemoryWindow(store, "k", rule, t0).allowed).toBe(true);
    expect(hitMemoryWindow(store, "k", rule, t0 + 1_000).allowed).toBe(true);
    const third = hitMemoryWindow(store, "k", rule, t0 + 2_000);
    expect(third).toEqual({ allowed: true, remaining: 0, retryAfterSec: 58 });
    const fourth = hitMemoryWindow(store, "k", rule, t0 + 3_000);
    expect(fourth).toEqual({ allowed: false, remaining: 0, retryAfterSec: 57 });
  });

  it("starts a fresh window once the old one expires", () => {
    const store = new Map<string, MemoryWindow>();
    const t0 = 2_000_000;
    hitMemoryWindow(store, "k", rule, t0);
    hitMemoryWindow(store, "k", rule, t0);
    hitMemoryWindow(store, "k", rule, t0);
    expect(hitMemoryWindow(store, "k", rule, t0 + 10_000).allowed).toBe(false);
    const fresh = hitMemoryWindow(store, "k", rule, t0 + 60_000);
    expect(fresh.allowed).toBe(true);
    expect(fresh.remaining).toBe(2);
  });

  it("keeps unrelated keys separate", () => {
    const store = new Map<string, MemoryWindow>();
    const t0 = 3_000_000;
    for (let index = 0; index < 3; index += 1) {
      hitMemoryWindow(store, "a", rule, t0);
    }
    expect(hitMemoryWindow(store, "a", rule, t0).allowed).toBe(false);
    expect(hitMemoryWindow(store, "b", rule, t0).allowed).toBe(true);
    expect(store.size).toBe(2);
  });
});
