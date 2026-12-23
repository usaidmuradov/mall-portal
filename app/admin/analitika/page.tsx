import type { Metadata } from "next";
import Link from "next/link";

import { pillGhost, pillPrimary } from "@/components/pill";
import {
  activitySeries,
  contactRate,
  isAnalyticsPeriod,
  periodStart,
  summarizeEvents,
  summarizeFloors,
  typeShares,
  type AnalyticsPeriod,
  type EventType,
} from "@/lib/admin/analytics";
import { getAdminStores, getAnalyticsEvents } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

const SHARE_SHADES = [
  "bg-ink",
  "bg-ink/80",
  "bg-ink/60",
  "bg-ink/40",
  "bg-ink/25",
  "bg-ink/15",
];

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.analyticsTitle} — newmall` };
}

/** Analytics report (Stage 4.4 + 2026-12-23 depth review): day / week / month. */
export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ davr?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;

  const params = await searchParams;
  const period: AnalyticsPeriod = isAnalyticsPeriod(params.davr)
    ? params.davr
    : "day";
  const now = new Date();
  const since = periodStart(period, now).toISOString();
  const [rows, stores] = await Promise.all([
    getAnalyticsEvents(since),
    getAdminStores(lang),
  ]);
  const summary = summarizeEvents(rows);
  const series = activitySeries(rows, period, now);
  const shares = typeShares(summary.counts);
  const rate = contactRate(summary.counts);
  const storeFloor: Record<number, number> = Object.fromEntries(
    stores.map((store) => [store.id, store.floorNumber]),
  );
  const floors = summarizeFloors(rows, storeFloor);
  const storeName = new Map(stores.map((store) => [store.id, store.name]));

  const periodTabs: { key: AnalyticsPeriod; label: string }[] = [
    { key: "day", label: t.admin.periodDay },
    { key: "week", label: t.admin.periodWeek },
    { key: "month", label: t.admin.periodMonth },
  ];
  const eventLabel: Record<EventType, string> = {
    search: t.admin.evSearch,
    store_card_view: t.admin.evStoreCard,
    contact_click: t.admin.evContact,
    promo_view: t.admin.evPromo,
    map_open: t.admin.evMapOpen,
    floor_switch: t.admin.evFloorSwitch,
  };
  const statCards: { label: string; value: string; hint?: string }[] = [
    { label: t.admin.analyticsTotal, value: String(rows.length) },
    { label: eventLabel.search, value: String(summary.counts.search) },
    {
      label: eventLabel.store_card_view,
      value: String(summary.counts.store_card_view),
    },
    {
      label: eventLabel.contact_click,
      value: String(summary.counts.contact_click),
    },
    {
      label: t.admin.analyticsConversion,
      value: rate === null ? "—" : `${rate}%`,
      hint: t.admin.analyticsConversionHint,
    },
    { label: eventLabel.promo_view, value: String(summary.counts.promo_view) },
    { label: eventLabel.map_open, value: String(summary.counts.map_open) },
    {
      label: eventLabel.floor_switch,
      value: String(summary.counts.floor_switch),
    },
  ];
  const peak = Math.max(0, ...series.map((bucket) => bucket.count));
  const topStoreMax = summary.topStores[0]?.count ?? 0;
  const topQueryMax = summary.topQueries[0]?.count ?? 0;
  const floorMax = floors[0]?.count ?? 0;

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.analyticsTitle}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {t.admin.analyticsTotal}: {rows.length}
      </p>

      <nav
        aria-label={t.admin.analyticsTitle}
        className="mt-4 flex flex-wrap gap-2"
      >
        {periodTabs.map((tab) => (
          <Link
            key={tab.key}
            href={`/admin/analitika?davr=${tab.key}`}
            aria-current={tab.key === period ? "page" : undefined}
            className={tab.key === period ? pillPrimary : pillGhost}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-surface p-5 shadow-card"
          >
            <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              {card.label}
            </dt>
            <dd className="mt-2 font-display text-3xl font-semibold tracking-tight">
              {card.value}
            </dd>
            {card.hint && <p className="mt-1 text-xs text-muted">{card.hint}</p>}
          </div>
        ))}
      </dl>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
          {t.admin.analyticsEmpty}
        </p>
      ) : (
        <>
          <div className="mt-8 rounded-2xl border border-border bg-surface p-5 shadow-card">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-lg font-semibold tracking-tight">
                {t.admin.analyticsActivity}
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {t.admin.analyticsPeak}: {peak}
              </span>
            </div>
            <div
              className="mt-4 flex h-40 items-end gap-[3px]"
              role="img"
              aria-label={t.admin.analyticsActivity}
            >
              {series.map((bucket, index) => (
                <div
                  key={index}
                  title={`${bucket.label} — ${bucket.count}`}
                  className="group flex h-full flex-1 items-end"
                >
                  <div
                    className="w-full rounded-t-[3px] bg-ink/80 transition-colors group-hover:bg-ink"
                    style={{
                      height:
                        bucket.count === 0 || peak === 0
                          ? "0%"
                          : `${Math.max(2, Math.round((bucket.count / peak) * 100))}%`,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-muted">
              <span>{series[0]?.label}</span>
              <span>{series[Math.floor(series.length / 2)]?.label}</span>
              <span>{series[series.length - 1]?.label}</span>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <h3 className="font-display text-lg font-semibold tracking-tight">
                {t.admin.analyticsTopStores}
              </h3>
              {summary.topStores.length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  {t.admin.analyticsEmpty}
                </p>
              ) : (
                <ol className="mt-4 grid gap-3 text-sm">
                  {summary.topStores.map((row, index) => (
                    <li key={row.storeId} className="grid gap-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="min-w-0 truncate">
                          <span className="mr-2 font-mono text-[10px] text-muted">
                            {index + 1}.
                          </span>
                          {storeName.get(row.storeId) ?? `#${row.storeId}`}
                        </span>
                        <span className="font-mono text-xs font-medium">
                          {row.count}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-surface-muted">
                        <div
                          className="h-1.5 rounded-full bg-ink"
                          style={{
                            width: `${topStoreMax === 0 ? 0 : Math.round((row.count / topStoreMax) * 100)}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
            <h3 className="font-display text-lg font-semibold tracking-tight">
              {t.admin.analyticsTopQueries}
            </h3>
            {summary.topQueries.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                {t.admin.analyticsEmpty}
              </p>
            ) : (
              <ol className="mt-4 grid gap-3 text-sm">
                {summary.topQueries.map((row, index) => (
                  <li key={row.query} className="grid gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate">
                        <span className="mr-2 font-mono text-[10px] text-muted">
                          {index + 1}.
                        </span>
                        {row.query}
                      </span>
                      <span className="font-mono text-xs font-medium">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-muted">
                      <div
                        className="h-1.5 rounded-full bg-ink"
                        style={{
                          width: `${topQueryMax === 0 ? 0 : Math.round((row.count / topQueryMax) * 100)}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
            <h3 className="font-display text-lg font-semibold tracking-tight">
              {t.admin.analyticsShare}
            </h3>
            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full border border-border">
              {shares
                .map((share, index) => ({ share, shade: SHARE_SHADES[index] }))
                .filter(({ share }) => share.count > 0)
                .map(({ share, shade }) => (
                  <div
                    key={share.type}
                    title={`${eventLabel[share.type]} — ${share.count} (${share.percent}%)`}
                    style={{ width: `${share.percent}%` }}
                    className={shade}
                  />
                ))}
            </div>
            <ul className="mt-4 grid gap-2 text-sm">
              {shares.map((share, index) => (
                <li
                  key={share.type}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 rounded-sm ${SHARE_SHADES[index]}`}
                    />
                    <span className="truncate">{eventLabel[share.type]}</span>
                  </span>
                  <span className="font-mono text-xs">
                    {share.count} · {share.percent}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
            <h3 className="font-display text-lg font-semibold tracking-tight">
              {t.admin.analyticsFloors}
            </h3>
            {floors.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                {t.admin.analyticsEmpty}
              </p>
            ) : (
              <ol className="mt-4 grid gap-3 text-sm">
                {floors.map((row) => (
                  <li key={row.floor} className="grid gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate">
                        {row.floor} {t.catalog.floorSuffix}
                      </span>
                      <span className="font-mono text-xs font-medium">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface-muted">
                      <div
                        className="h-1.5 rounded-full bg-ink"
                        style={{
                          width: `${floorMax === 0 ? 0 : Math.round((row.count / floorMax) * 100)}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
          </div>
        </>
      )}
    </section>
  );
}
