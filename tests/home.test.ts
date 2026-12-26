import { describe, expect, it } from "vitest";

import { POPULAR_QUERIES, pickDailyStores } from "@/lib/home";

const STORES = Array.from({ length: 30 }, (_, index) => ({
  slug: `store-${index + 1}`,
}));

describe("Stage 6.8 home page helpers", () => {
  it("picks six stores for a day, deterministic for the same date key", () => {
    const first = pickDailyStores(STORES, "2026-12-26", 6);
    const second = pickDailyStores(STORES, "2026-12-26", 6);
    expect(first).toHaveLength(6);
    expect(first.map((store) => store.slug)).toEqual(
      second.map((store) => store.slug),
    );
  });

  it("rotates on the next day", () => {
    const today = pickDailyStores(STORES, "2026-12-26", 6);
    const tomorrow = pickDailyStores(STORES, "2026-12-27", 6);
    expect(tomorrow.map((store) => store.slug)).not.toEqual(
      today.map((store) => store.slug),
    );
  });

  it("never repeats a store and never mutates the input", () => {
    const snapshot = STORES.map((store) => store.slug);
    const picked = pickDailyStores(STORES, "2026-12-26", 6);
    expect(new Set(picked.map((store) => store.slug)).size).toBe(6);
    expect(STORES.map((store) => store.slug)).toEqual(snapshot);
  });

  it("handles short lists and odd counts", () => {
    expect(pickDailyStores(STORES.slice(0, 3), "2026-12-26", 6)).toHaveLength(3);
    expect(pickDailyStores(STORES, "2026-12-26", 0)).toEqual([]);
    expect(pickDailyStores([], "2026-12-26", 6)).toEqual([]);
  });

  it("ships six unique popular queries for the catalog search", () => {
    expect(POPULAR_QUERIES).toHaveLength(6);
    expect(new Set(POPULAR_QUERIES).size).toBe(6);
    for (const word of POPULAR_QUERIES) {
      expect(word).toBe(word.trim().toLowerCase());
      expect(word).not.toBe("");
    }
  });
});
