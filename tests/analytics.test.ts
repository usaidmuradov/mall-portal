import { describe, expect, it } from "vitest";

import {
  activitySeries,
  contactRate,
  isAnalyticsPeriod,
  periodStart,
  summarizeEvents,
  summarizeFloors,
  typeShares,
  type AnalyticsEventRow,
  type EventType,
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
  const stamp = "2026-12-22T11:30:00.000Z";
  const rows: AnalyticsEventRow[] = [
    { type: "search", store_id: null, payload: { q: "Krossovka" }, created_at: stamp },
    { type: "search", store_id: null, payload: { q: "  krossovka " }, created_at: stamp },
    { type: "search", store_id: null, payload: { q: "atir" }, created_at: stamp },
    { type: "search", store_id: null, payload: {}, created_at: stamp },
    { type: "store_card_view", store_id: 1, payload: null, created_at: stamp },
    { type: "store_card_view", store_id: 1, payload: null, created_at: stamp },
    { type: "contact_click", store_id: 1, payload: { kind: "phone" }, created_at: stamp },
    { type: "promo_view", store_id: 2, payload: { promo_id: 3 }, created_at: stamp },
    { type: "map_open", store_id: null, payload: null, created_at: stamp },
    { type: "floor_switch", store_id: null, payload: null, created_at: stamp },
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

describe("activitySeries", () => {
  // Local-time constructor keeps the assertions timezone-independent.
  const now = new Date(2026, 11, 22, 12, 30, 0);
  const row = (minutesAgo: number): AnalyticsEventRow => ({
    type: "search",
    store_id: null,
    payload: null,
    created_at: new Date(now.getTime() - minutesAgo * 60_000).toISOString(),
  });
  const rows: AnalyticsEventRow[] = [
    row(10), // current hour
    row(3 * 60 + 5), // three hours ago
    row(2 * 24 * 60), // two days ago
    row(40 * 24 * 60), // 40 days ago — outside the month window
    { type: "search", store_id: null, payload: null, created_at: "not-a-date" },
  ];

  it("builds 24 hourly buckets for the day, ending with the current hour", () => {
    const series = activitySeries(rows, "day", now);
    expect(series).toHaveLength(24);
    expect(series[23]).toEqual({ label: "12:00", count: 1 });
    expect(series[20].count).toBe(1); // 12:30 minus 3 h 5 min → 09:25 hour
    expect(series.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(2);
  });

  it("builds 7 daily buckets for the week", () => {
    const series = activitySeries(rows, "week", now);
    expect(series).toHaveLength(7);
    expect(series[6].count).toBe(2); // today: 10 min ago + 3 h 5 min ago
    expect(series[4].count).toBe(1); // two days ago
    expect(series.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(3);
  });

  it("builds 30 daily buckets for the month and ignores older rows", () => {
    const series = activitySeries(rows, "month", now);
    expect(series).toHaveLength(30);
    expect(series.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(3);
  });

  it("counts nothing when there are no rows", () => {
    const series = activitySeries([], "week", now);
    expect(series.every((bucket) => bucket.count === 0)).toBe(true);
  });
});

describe("typeShares & contactRate", () => {
  const counts: Record<EventType, number> = {
    search: 4,
    store_card_view: 2,
    contact_click: 1,
    promo_view: 1,
    map_open: 1,
    floor_switch: 1,
  };

  it("computes each type's share of the total with one decimal", () => {
    const shares = typeShares(counts);
    expect(shares).toHaveLength(6);
    expect(shares[0]).toEqual({ type: "search", count: 4, percent: 40 });
    expect(shares[1]).toEqual({
      type: "store_card_view",
      count: 2,
      percent: 20,
    });
    expect(shares[5]).toEqual({ type: "floor_switch", count: 1, percent: 10 });
  });

  it("returns zero shares when there are no events", () => {
    const empty = Object.fromEntries(
      Object.keys(counts).map((key) => [key, 0]),
    ) as Record<EventType, number>;
    expect(typeShares(empty).every((share) => share.percent === 0)).toBe(true);
  });

  it("computes the contact rate and returns null without card views", () => {
    expect(contactRate(counts)).toBe(50);
    expect(
      contactRate({ ...counts, store_card_view: 3, contact_click: 1 }),
    ).toBe(33.3);
    expect(contactRate({ ...counts, store_card_view: 0 })).toBeNull();
  });
});

describe("summarizeFloors", () => {
  const stamp = "2026-12-22T11:30:00.000Z";
  const rows: AnalyticsEventRow[] = [
    { type: "store_card_view", store_id: 1, payload: null, created_at: stamp },
    { type: "contact_click", store_id: 1, payload: null, created_at: stamp },
    { type: "promo_view", store_id: 2, payload: null, created_at: stamp },
    { type: "store_card_view", store_id: 9, payload: null, created_at: stamp },
    { type: "search", store_id: null, payload: { q: "x" }, created_at: stamp },
  ];

  it("groups store-scoped events by floor and skips unknown stores", () => {
    expect(summarizeFloors(rows, { 1: 1, 2: 2 })).toEqual([
      { floor: 1, count: 2 },
      { floor: 2, count: 1 },
    ]);
  });

  it("breaks ties by the smaller floor number", () => {
    const tied: AnalyticsEventRow[] = [
      { type: "promo_view", store_id: 2, payload: null, created_at: stamp },
      { type: "store_card_view", store_id: 1, payload: null, created_at: stamp },
    ];
    expect(summarizeFloors(tied, { 1: 3, 2: 2 })).toEqual([
      { floor: 2, count: 1 },
      { floor: 3, count: 1 },
    ]);
  });
});
