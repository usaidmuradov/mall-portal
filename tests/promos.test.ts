import { describe, expect, it } from "vitest";

import { isPromoActive } from "@/lib/promos";

const NOW = new Date("2026-12-19T10:00:00Z");
const base = {
  isActive: true,
  startsAt: "2026-12-18T10:00:00Z",
  endsAt: "2026-12-25T10:00:00Z",
};

describe("isPromoActive", () => {
  it("is true inside the window", () => {
    expect(isPromoActive(base, NOW)).toBe(true);
  });

  it("is false after the end (expired promo)", () => {
    expect(
      isPromoActive({ ...base, endsAt: "2026-12-19T09:59:59Z" }, NOW),
    ).toBe(false);
  });

  it("is false before the start", () => {
    expect(
      isPromoActive({ ...base, startsAt: "2026-12-19T10:00:01Z" }, NOW),
    ).toBe(false);
  });

  it("is false when switched off", () => {
    expect(isPromoActive({ ...base, isActive: false }, NOW)).toBe(false);
  });

  it("includes both boundaries", () => {
    expect(
      isPromoActive({ ...base, startsAt: "2026-12-19T10:00:00Z" }, NOW),
    ).toBe(true);
    expect(
      isPromoActive({ ...base, endsAt: "2026-12-19T10:00:00Z" }, NOW),
    ).toBe(true);
  });
});
