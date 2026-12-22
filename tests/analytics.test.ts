import { describe, expect, it } from "vitest";

import {
  isAnalyticsPeriod,
  periodStart,
  summarizeEvents,
  type AnalyticsEventRow,
} from "@/lib/admin/analytics";

describe("analytics periods", () => {
  const now = new Date("2026-12-22T12:00:00.000Z");

  it("computes 1 / 7 / 30 day rolling windows", () => {
    expect(periodStart("day", now).toISOString()).toBe(
      "2026-12-21T12:00:00.000Z",
    );
    expect(periodStart("week", now).toISOString()).toBe(
      "2026-12-15T12:00:00.000Z",
    );
    expect(periodStart("month", now).toISOString()).toBe(
      "2026-11-22T12:00:00.000Z",
    );
  });

  it("guards the URL value", () => {
    expect(isAnalyticsPeriod("week")).toBe(true);
    expect(isAnalyticsPeriod("year")).toBe(false);
    expect(isAnalyticsPeriod(undefined)).toBe(false);
  });
});

describe("summarizeEvents", () => {
  const rows: AnalyticsEventRow[] = [
    { type: "search", store_id: null, payload: { q: "Krossovka" } },
    { type: "search", store_id: null, payload: { q: "  krossovka " } },
    { type: "search", store_id: null, payload: { q: "atir" } },
    { type: "search", store_id: null, payload: {} },
    { type: "store_card_view", store_id: 1, payload: null },
    { type: "store_card_view", store_id: 1, payload: null },
    { type: "contact_click", store_id: 1, payload: { kind: "phone" } },
    { type: "promo_view", store_id: 2, payload: { promo_id: 3 } },
    { type: "map_open", store_id: null, payload: null },
    { type: "floor_switch", store_id: null, payload: null },
  ];

  it("counts every event type, zero included", () => {
    const summary = summarizeEvents(rows);
    expect(summary.counts).toEqual({
      search: 4,
      store_card_view: 2,
      contact_click: 1,
      promo_view: 1,
      map_open: 1,
      floor_switch: 1,
    });
  });

  it("ranks the busiest stores from store-scoped events", () => {
    const summary = summarizeEvents(rows);
    expect(summary.topStores).toEqual([
      { storeId: 1, count: 3 },
      { storeId: 2, count: 1 },
    ]);
  });

  it("ranks search queries trimmed and lower-cased", () => {
    const summary = summarizeEvents(rows);
    expect(summary.topQueries).toEqual([
      { query: "krossovka", count: 2 },
      { query: "atir", count: 1 },
    ]);
  });

  it("honours the ranking limit", () => {
    const summary = summarizeEvents(rows, 1);
    expect(summary.topStores).toHaveLength(1);
    expect(summary.topQueries).toHaveLength(1);
  });
});
