import type { Metadata } from "next";
import Link from "next/link";

import { adminErrorText } from "@/components/admin/error-text";
import { adminErrorBox } from "@/components/admin/styles";
import { getAdminPromos } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.promosTitle} — newmall` };
}

export default async function AdminPromosPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const params = await searchParams;
  const promos = await getAdminPromos(lang);
  const statusLabel = {
    off: t.admin.pOff,
    pending: t.admin.pPending,
    live: t.admin.pLive,
    expired: t.admin.pExpired,
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          {t.admin.promosTitle}
        </h2>
        <Link
          href="/admin/aksiyalar/yangi"
          className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
        >
          {t.admin.newPromo}
        </Link>
      </div>

      {params.xato && (
        <p role="alert" className={adminErrorBox}>
          {adminErrorText(t, params.xato)}
        </p>
      )}

      <ul className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface">
        {promos.map((promo) => (
          <li
            key={promo.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{promo.title_uz}</p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {promo.storeName} · {formatDate(promo.starts_at, lang)} –{" "}
                {formatDate(promo.ends_at, lang)} ·{" "}
                {statusLabel[promo.status]}
              </p>
            </div>
            <Link
              href={`/admin/aksiyalar/${promo.id}`}
              className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-muted"
            >
              {t.admin.edit} →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
