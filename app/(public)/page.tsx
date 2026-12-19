import Link from "next/link";

import PromoCard from "@/components/PromoCard";
import { formatDate } from "@/lib/format";
import { format, getDictionary } from "@/lib/i18n";
import { getActivePromos, getCategories, getStoresCount } from "@/lib/queries";

export default async function HomePage() {
  const { lang, t } = await getDictionary();
  const [categories, promos, storesCount] = await Promise.all([
    getCategories(lang),
    getActivePromos(lang),
    getStoresCount(),
  ]);

  return (
    <div className="mx-auto w-full max-w-5xl px-4">
      <section className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          {format(t.home.badge, { count: storesCount })}
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {t.home.heroTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-muted">{t.home.heroSubtitle}</p>

        <form
          action="/dokonlar"
          method="get"
          role="search"
          className="mt-6 flex max-w-xl gap-2"
        >
          <label htmlFor="home-q" className="sr-only">
            {t.home.searchPlaceholder}
          </label>
          <input
            id="home-q"
            name="q"
            type="search"
            placeholder={t.home.searchPlaceholder}
            className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-sm outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
          <button
            type="submit"
            className="h-11 shrink-0 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
          >
            {t.home.searchButton}
          </button>
        </form>
      </section>

      <section className="mt-10" aria-labelledby="home-categories">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="home-categories" className="text-xl font-semibold tracking-tight">
            {t.home.categoriesTitle}
          </h2>
          <Link
            href="/dokonlar"
            className="text-sm font-medium text-accent hover:text-accent-dark"
          >
            {t.home.allStores} →
          </Link>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/dokonlar?category=${category.slug}`}
                className="inline-flex rounded-full border border-border bg-surface px-4 py-2 text-sm transition-colors hover:border-accent hover:text-accent"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="home-promos">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="home-promos" className="text-xl font-semibold tracking-tight">
            {t.home.promosTitle}
          </h2>
          <Link
            href="/aksiyalar"
            className="text-sm font-medium text-accent hover:text-accent-dark"
          >
            {t.home.allPromos} →
          </Link>
        </div>
        {promos.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{t.promos.empty}</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
      </section>
    </div>
  );
}
