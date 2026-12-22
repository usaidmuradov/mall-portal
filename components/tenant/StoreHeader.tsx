import Link from "next/link";

import { pillGhost, pillPrimary } from "@/components/pill";
import type { Dictionary } from "@/lib/i18n";

export type StoreTab = "details" | "products" | "promos";

/**
 * Tenant store management header (Stage 4.1 polish): back/public pill buttons
 * and three tab buttons — details, products, promos — each its own page.
 */
export default function StoreHeader({
  t,
  store,
  active,
  productCount,
  promoCount,
}: {
  t: Dictionary;
  store: { id: number; name: string; slug: string };
  active: StoreTab;
  productCount: number;
  promoCount: number;
}) {
  const base = `/kabinet/dokonlar/${store.id}`;
  const tabs: { key: StoreTab; href: string; label: string }[] = [
    { key: "details", href: base, label: t.cabinet.fieldsTitle },
    {
      key: "products",
      href: `${base}/mahsulotlar`,
      label: `${t.cabinet.productsTitle} (${productCount})`,
    },
    {
      key: "promos",
      href: `${base}/aksiyalar`,
      label: `${t.cabinet.promosTab} (${promoCount})`,
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/kabinet" className={pillGhost}>
          ← {t.cabinet.backStores}
        </Link>
        <Link href={`/dokonlar/${store.slug}`} className={pillGhost}>
          {t.cabinet.publicPage} →
        </Link>
      </div>
      <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight">
        {store.name}{" "}
        <span className="font-mono text-sm text-muted">/ {store.slug}</span>
      </h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        {t.cabinet.fieldsHint}
      </p>
      <nav
        aria-label={t.cabinet.manageTitle}
        className="mt-5 flex flex-wrap gap-2"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={tab.key === active ? "page" : undefined}
            className={tab.key === active ? pillPrimary : pillGhost}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
