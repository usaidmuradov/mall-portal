import type { Metadata } from "next";
import Link from "next/link";

import { getPendingRequestsCount } from "@/lib/admin/queries";
import { isAdminRole, isSuperadminRole } from "@/lib/auth";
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

  const [stores, promos, categories, floors, pendingCount] = await Promise.all([
    getStoresCount(),
    getActivePromos(lang),
    getCategories(lang),
    getFloors(lang),
    getPendingRequestsCount(),
  ]);

  const stats = [
    { label: t.admin.statsStores, value: stores },
    { label: t.admin.statsPromos, value: promos.length },
    { label: t.admin.statsCategories, value: categories.length },
    { label: t.admin.statsFloors, value: floors.length },
  ];

  const sections = [
    { href: "/admin/dokonlar", label: t.admin.navStores },
    { href: "/admin/kategoriyalar", label: t.admin.navCategories },
    { href: "/admin/aksiyalar", label: t.admin.navPromos },
    { href: "/admin/qavatlar", label: t.admin.navFloors },
    {
      href: "/admin/moderatsiya",
      label: `${t.admin.navModeration} (${pendingCount})`,
    },
    { href: "/admin/analitika", label: t.admin.navAnalytics },
    { href: "/admin/import", label: t.admin.navImport },
    ...(isSuperadminRole(user.role)
      ? [{ href: "/admin/foydalanuvchilar", label: t.admin.navUsers }]
      : []),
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
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="rounded-2xl border border-border bg-surface p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift"
          >
            <p className="font-display text-lg font-semibold tracking-tight">
              {section.label}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t.admin.navOpen} →
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
