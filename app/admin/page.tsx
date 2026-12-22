import type { Metadata } from "next";

import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";
import {
  getActivePromos,
  getCategories,
  getFloors,
  getStoresCount,
} from "@/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.title} — newmall` };
}

export default async function AdminHomePage() {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  // The layout renders the 403 notice for a wrong role — skip the queries.
  if (!isAdminRole(user.role)) return null;

  const [stores, promos, categories, floors] = await Promise.all([
    getStoresCount(),
    getActivePromos(lang),
    getCategories(lang),
    getFloors(lang),
  ]);

  const stats = [
    { label: t.admin.statsStores, value: stores },
    { label: t.admin.statsPromos, value: promos.length },
    { label: t.admin.statsCategories, value: categories.length },
    { label: t.admin.statsFloors, value: floors.length },
  ];

  return (
    <>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-surface p-5 shadow-card"
          >
            <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
              {stat.label}
            </dt>
            <dd className="mt-2 font-display text-3xl font-semibold tracking-tight">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
        {t.admin.soon}
      </p>
    </>
  );
}
