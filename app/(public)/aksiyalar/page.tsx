import type { Metadata } from "next";

import PromoCard from "@/components/PromoCard";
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
    <div className="mx-auto w-full max-w-5xl px-4">
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">
        {t.promos.title}
      </h1>
      <p className="mt-2 text-muted">{t.promos.subtitle}</p>

      {promos.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          {t.promos.empty}
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {promos.map((promo) => (
            <PromoCard
              key={promo.id}
              promoId={promo.id}
              storeId={promo.storeId}
              storeSlug={promo.storeSlug}
              storeName={promo.storeName}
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
