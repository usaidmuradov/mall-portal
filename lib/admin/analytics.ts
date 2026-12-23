/**
 * Analytics report helpers (Stage 4.4 + depth review 2026-12-23). Pure
 * functions so the report logic is unit-tested: rolling period windows, the
 * summary of raw `events` rows (counts per type, top stores, top queries),
 * the activity time series, type shares, the contact rate and floor totals.
 */
export const ANALYTICS_PERIODS = ["day", "week", "month"] as const;
export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

export const EVENT_TYPES = [
  "search",
  "store_card_view",
  "contact_click",
  "promo_view",
  "map_open",
  "floor_switch",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export function isAnalyticsPeriod(value: unknown): value is AnalyticsPeriod {
  return value === "day" || value === "week" || value === "month";
}

/** Rolling window start: last 1 day / 7 days / 30 days before `now`. */
export function periodStart(period: AnalyticsPeriod, now: Date): Date {
  const days = period === "day" ? 1 : period === "week" ? 7 : 30;
  return new Date(now.getTime() - days * 24 * 3600 * 1000);
}

export type AnalyticsEventRow = {
  type: string;
  store_id: number | null;
  payload: Record<string, unknown> | null;
  /** ISO timestamp of the event — needed for the time series. */
  created_at: string;
};

export type AnalyticsSummary = {
  counts: Record<EventType, number>;
  topStores: { storeId: number; count: number }[];
  topQueries: { query: string; count: number }[];
};

/**
 * Summarise event rows: per-type counts (all six keys always present), the
 * busiest stores (any event carrying a store_id) and the top search queries
 * (`payload.q`, trimmed + lower-cased). `topLimit` caps the two rankings.
 */
export function summarizeEvents(
  rows: AnalyticsEventRow[],
  topLimit = 5,
): AnalyticsSummary {
  const counts = Object.fromEntries(
    EVENT_TYPES.map((type) => [type, 0]),
  ) as Record<EventType, number>;
  const storeCounts = new Map<number, number>();
  const queryCounts = new Map<string, number>();

  for (const row of rows) {
    if ((EVENT_TYPES as readonly string[]).includes(row.type)) {
      counts[row.type as EventType] += 1;
    }
    if (typeof row.store_id === "number") {
      storeCounts.set(row.store_id, (storeCounts.get(row.store_id) ?? 0) + 1);
    }
    if (row.type === "search") {
      const raw =
        row.payload && typeof row.payload.q === "string"
          ? row.payload.q.trim().toLowerCase()
          : "";
      if (raw !== "") queryCounts.set(raw, (queryCounts.get(raw) ?? 0) + 1);
    }
  }

  const topStores = [...storeCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topLimit)
    .map(([storeId, count]) => ({ storeId, count }));
  const topQueries = [...queryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, topLimit)
    .map(([query, count]) => ({ query, count }));

  return { counts, topStores, topQueries };
}

/* -------------------- activity series & proportions (2026-12-23) -------------------- */

export type SeriesBucket = { label: string; count: number };

const HOUR_MS = 3_600_000;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Activity buckets for the chosen period in server-local time: 24 hourly
 * buckets for «day» (ending with the current hour), 7 daily buckets for
 * «week» and 30 daily buckets for «month» (ending with today).
 */
export function activitySeries(
  rows: AnalyticsEventRow[],
  period: AnalyticsPeriod,
  now: Date,
): SeriesBucket[] {
  const buckets: { start: number; end: number; label: string }[] = [];
  if (period === "day") {
    const currentHour = new Date(now);
    currentHour.setMinutes(0, 0, 0);
    for (let offset = 23; offset >= 0; offset -= 1) {
      const start = new Date(currentHour.getTime() - offset * HOUR_MS);
      buckets.push({
        start: start.getTime(),
        end: start.getTime() + HOUR_MS,
        label: `${pad2(start.getHours())}:00`,
      });
    }
  } else {
    const days = period === "week" ? 7 : 30;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const start = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - offset,
      );
      const end = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + 1,
      );
      buckets.push({
        start: start.getTime(),
        end: end.getTime(),
        label: `${pad2(start.getDate())}.${pad2(start.getMonth() + 1)}`,
      });
    }
  }

  const counts = buckets.map(() => 0);
  for (const row of rows) {
    const time = Date.parse(row.created_at);
    if (Number.isNaN(time)) continue;
    for (let index = 0; index < buckets.length; index += 1) {
      if (time >= buckets[index].start && time < buckets[index].end) {
        counts[index] += 1;
        break;
      }
    }
  }
  return buckets.map((bucket, index) => ({
    label: bucket.label,
    count: counts[index],
  }));
}

export type TypeShare = { type: EventType; count: number; percent: number };

/** Each event type's share of the six-type total (0–100, one decimal). */
export function typeShares(counts: Record<EventType, number>): TypeShare[] {
  const total = EVENT_TYPES.reduce((sum, type) => sum + counts[type], 0);
  return EVENT_TYPES.map((type) => ({
    type,
    count: counts[type],
    percent:
      total === 0 ? 0 : Math.round((counts[type] / total) * 1000) / 10,
  }));
}

/** contact_click ÷ store_card_view in percent; null without card views. */
export function contactRate(counts: Record<EventType, number>): number | null {
  if (counts.store_card_view === 0) return null;
  return Math.round((counts.contact_click / counts.store_card_view) * 1000) / 10;
}

export type FloorCount = { floor: number; count: number };

/** Store-scoped events grouped by floor (stores missing from the map are skipped). */
export function summarizeFloors(
  rows: AnalyticsEventRow[],
  storeFloor: Record<number, number>,
): FloorCount[] {
  const totals = new Map<number, number>();
  for (const row of rows) {
    if (typeof row.store_id !== "number") continue;
    const floor = storeFloor[row.store_id];
    if (typeof floor !== "number") continue;
    totals.set(floor, (totals.get(floor) ?? 0) + 1);
  }
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .map(([floor, count]) => ({ floor, count }));
}
