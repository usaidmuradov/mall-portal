import type { Metadata } from "next";
import Link from "next/link";

import { adminErrorText } from "@/components/admin/error-text";
import { adminErrorBox } from "@/components/admin/styles";
import { getAdminStores } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.storesTitle} — newmall` };
}

export default async function AdminStoresPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const params = await searchParams;
  const stores = await getAdminStores(lang);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          {t.admin.storesTitle}
        </h2>
        <Link
          href="/admin/dokonlar/yangi"
          className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
        >
          {t.admin.newStore}
        </Link>
      </div>

      {params.xato && (
        <p role="alert" className={adminErrorBox}>
          {adminErrorText(t, params.xato)}
        </p>
      )}

      <ul className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface">
        {stores.map((store) => (
          <li
            key={store.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5 last:border-b-0"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">
                {store.name}{" "}
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  / {store.slug}
                </span>
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {store.categoryName} · {store.floorNumber}-
                {t.catalog.floorSuffix} ·{" "}
                {store.isActive ? t.admin.active : t.admin.inactive}
              </p>
            </div>
            <Link
              href={`/admin/dokonlar/${store.id}`}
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
