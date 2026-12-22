import type { Metadata } from "next";
import Link from "next/link";

import { pillGhost, pillPrimary } from "@/components/pill";
import {
  isAnalyticsPeriod,
  periodStart,
  summarizeEvents,
  type AnalyticsPeriod,
  type EventType,
} from "@/lib/admin/analytics";
import { getAdminStores, getAnalyticsEvents } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.analyticsTitle} — newmall` };
}

/** Analytics report (Stage 4.4): day / week / month event summaries. */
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
  const since = periodStart(period, new Date()).toISOString();
  const [rows, stores] = await Promise.all([
    getAnalyticsEvents(since),
    getAdminStores(lang),
  ]);
  const summary = summarizeEvents(rows);
  const storeName = new Map(stores.map((store) => [store.id, store.name]));

  const periodTabs: { key: AnalyticsPeriod; label: string }[] = [
    { key: "day", label: t.admin.periodDay },
    { key: "week", label: t.admin.periodWeek },
    { key: "month", label: t.admin.periodMonth },
  ];
  const statCards: { key: EventType; label: string }[] = [
    { key: "search", label: t.admin.evSearch },
    { key: "store_card_view", label: t.admin.evStoreCard },
    { key: "contact_click", label: t.admin.evContact },
    { key: "promo_view", label: t.admin.evPromo },
    { key: "map_open", label: t.admin.evMapOpen },
    { key: "floor_switch", label: t.admin.evFloorSwitch },
  ];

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

      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <div
            key={card.key}
            className="rounded-2xl border border-border bg-surface p-5 shadow-card"
          >
            <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              {card.label}
            </dt>
            <dd className="mt-2 font-display text-3xl font-semibold tracking-tight">
              {summary.counts[card.key]}
            </dd>
          </div>
        ))}
      </dl>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
          {t.admin.analyticsEmpty}
        </p>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-card">
            <h3 className="font-display text-lg font-semibold tracking-tight">
              {t.admin.analyticsTopStores}
            </h3>
            {summary.topStores.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                {t.admin.analyticsEmpty}
              </p>
            ) : (
              <ol className="mt-3 grid gap-2 text-sm">
                {summary.topStores.map((row, index) => (
                  <li
                    key={row.storeId}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="min-w-0 truncate">
                      <span className="mr-2 font-mono text-[10px] text-muted">
                        {index + 1}.
                      </span>
                      {storeName.get(row.storeId) ?? `#${row.storeId}`}
                    </span>
                    <span className="font-mono text-xs font-medium">
                      {row.count}
                    </span>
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
              <ol className="mt-3 grid gap-2 text-sm">
                {summary.topQueries.map((row, index) => (
                  <li
                    key={row.query}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="min-w-0 truncate">
                      <span className="mr-2 font-mono text-[10px] text-muted">
                        {index + 1}.
                      </span>
                      {row.query}
                    </span>
                    <span className="font-mono text-xs font-medium">
                      {row.count}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
