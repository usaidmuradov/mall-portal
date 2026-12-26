import { describe, expect, it } from "vitest";

import {
  mallIsOpenAt,
  tashkentDateKey,
  tashkentMinutes,
} from "@/lib/hours";

describe("Stage 6.8 mall hours (Asia/Tashkent, UTC+5)", () => {
  it("converts UTC to Tashkent minutes", () => {
    expect(tashkentMinutes(new Date("2026-12-26T05:00:00Z"))).toBe(600);
    // 19:30 UTC = 00:30 next day in Tashkent — wraps past midnight.
    expect(tashkentMinutes(new Date("2026-12-26T19:30:00Z"))).toBe(30);
  });

  it("is closed just before 10:00 and opens at 10:00", () => {
    expect(mallIsOpenAt(new Date("2026-12-26T04:59:59Z"))).toBe(false); // 09:59:59
    expect(mallIsOpenAt(new Date("2026-12-26T05:00:00Z"))).toBe(true); // 10:00:00
  });

  it("is open until 21:59 and closed at 22:00", () => {
    expect(mallIsOpenAt(new Date("2026-12-26T16:59:59Z"))).toBe(true); // 21:59:59
    expect(mallIsOpenAt(new Date("2026-12-26T17:00:00Z"))).toBe(false); // 22:00:00
  });

  it("is closed after midnight Tashkent time", () => {
    expect(mallIsOpenAt(new Date("2026-12-26T20:00:00Z"))).toBe(false); // 01:00 next day
  });

  it("keys the Tashkent calendar day, not the UTC day", () => {
    expect(tashkentDateKey(new Date("2026-12-26T18:59:59Z"))).toBe("2026-12-26");
    expect(tashkentDateKey(new Date("2026-12-26T19:00:00Z"))).toBe("2026-12-27");
    expect(tashkentDateKey(new Date("2026-12-31T19:30:00Z"))).toBe("2027-01-01");
  });
});
