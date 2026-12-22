import type { Metadata } from "next";
import Link from "next/link";

import { canAccessCabinet } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";
import { getTenantStores } from "@/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.cabinet.title} — newmall` };
}

export default async function KabinetPage() {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  // The layout renders the 403 notice for a wrong role — skip the queries.
  if (!canAccessCabinet(user.role)) return null;

  const stores = await getTenantStores(lang, user.id);

  return (
    <section aria-labelledby="kabinet-stores">
      <h2
        id="kabinet-stores"
        className="font-display text-2xl font-semibold tracking-tight"
      >
        {t.cabinet.storesTitle}
      </h2>
      {stores.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
          {t.cabinet.noStores}
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <li
              key={store.id}
              className="flex flex-col rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <p className="font-display text-lg font-semibold tracking-tight">
                {store.name}
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {store.isActive ? t.cabinet.active : t.cabinet.inactive}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Link
                  href={`/kabinet/dokonlar/${store.id}`}
                  className="inline-flex font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-muted"
                >
                  {t.cabinet.manage} →
                </Link>
                {store.isActive && (
                  <Link
                    href={`/dokonlar/${store.slug}`}
                    className="inline-flex font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-muted"
                  >
                    {t.cabinet.viewStore} →
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
