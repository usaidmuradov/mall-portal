import type { Metadata } from "next";

import PromoCard from "@/components/PromoCard";
import Reveal from "@/components/Reveal";
import { formatDate } from "@/lib/format";
import { format, getDictionary } from "@/lib/i18n";
import { getActivePromos } from "@/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.promos.title} — newmall` };
}

export default async function PromosPage() {
  const { lang, t } = await getDictionary();
  const promos = await getActivePromos(lang);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Reveal eager>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          newmall / {t.nav.promos}
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {t.promos.title}
        </h1>
        <p className="mt-3 max-w-xl text-muted">{t.promos.subtitle}</p>
      </Reveal>

      {/* Keeps the heading order h1 → h2 → h3 (card titles) for screen readers. */}
      <h2 className="sr-only">{t.promos.listHeading}</h2>

      {promos.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
          {t.promos.empty}
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promos.map((promo, index) => (
            <PromoCard
              key={promo.id}
              eager={index < 3}
              promoId={promo.id}
              storeId={promo.storeId}
              storeSlug={promo.storeSlug}
              storeName={promo.storeName}
              imageUrl={promo.imageUrl}
              title={promo.title}
              description={promo.description}
              endsAtLabel={format(t.promos.until, {
                date: formatDate(promo.endsAt, lang),
              })}
              viewStoreLabel={t.home.viewStore}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
