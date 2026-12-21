import Link from "next/link";

import PromoCard from "@/components/PromoCard";
import Reveal from "@/components/Reveal";
import SearchBox from "@/components/SearchBox";
import { formatDate } from "@/lib/format";
import { format, getDictionary } from "@/lib/i18n";
import {
  getActivePromos,
  getCategories,
  getFloors,
  getStoresCount,
} from "@/lib/queries";

export default async function HomePage() {
  const { lang, t } = await getDictionary();
  const [categories, promos, storesCount, floors] = await Promise.all([
    getCategories(lang),
    getActivePromos(lang),
    getStoresCount(),
    getFloors(lang),
  ]);

  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto w-full max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
          <Reveal>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
              {format(t.home.badge, { count: storesCount })}
            </p>
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              {t.home.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted sm:text-lg">
              {t.home.heroSubtitle}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <form
              action="/dokonlar"
              method="get"
              role="search"
              className="mt-8 flex max-w-2xl items-center gap-2 rounded-full border border-ink/15 bg-surface p-1.5 shadow-card transition-colors focus-within:border-ink"
            >
              <label htmlFor="home-q" className="sr-only">
                {t.home.searchPlaceholder}
              </label>
              <SearchBox
                id="home-q"
                placeholder={t.home.searchPlaceholder}
                label={t.home.searchPlaceholder}
                lang={lang}
                wrapperClassName="relative min-w-0 flex-1"
                inputClassName="h-11 w-full rounded-full bg-transparent px-4 text-sm outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                className="h-11 shrink-0 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
              >
                {t.home.searchButton}
              </button>
            </form>
          </Reveal>

          <Reveal delay={200}>
            <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-6 border-t border-border pt-6">
              {[
                { label: t.home.statsStores, value: storesCount },
                { label: t.home.statsFloors, value: floors.length },
                { label: t.home.statsCategories, value: categories.length },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-3xl font-semibold tracking-tight">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="home-categories"
        className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6"
      >
        <Reveal className="flex items-end justify-between gap-4">
          <h2
            id="home-categories"
            className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {t.home.categoriesTitle}
          </h2>
          <Link
            href="/dokonlar"
            className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:text-muted"
          >
            {t.home.allStores} →
          </Link>
        </Reveal>
        <Reveal
          as="ul"
          delay={80}
          className="reveal-list mt-6 flex flex-wrap gap-2"
        >
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={`/dokonlar?category=${category.slug}`}
                className="inline-flex items-center rounded-full border border-ink/15 bg-surface px-4 py-2 text-sm transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </Reveal>
      </section>

      <section
        aria-labelledby="home-promos"
        className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6"
      >
        <Reveal className="flex items-end justify-between gap-4">
          <h2
            id="home-promos"
            className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {t.home.promosTitle}
          </h2>
          <Link
            href="/aksiyalar"
            className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.18em] transition-colors hover:text-muted"
          >
            {t.home.allPromos} →
          </Link>
        </Reveal>
        {promos.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
            {t.promos.empty}
          </p>
        ) : (
          <Reveal
            as="ul"
            delay={80}
            className="reveal-list mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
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
          </Reveal>
        )}
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6">
        <Reveal>
          <div className="rounded-3xl bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-white/50">
              {t.map.title}
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-2xl font-semibold tracking-tight sm:text-4xl">
              {t.home.mapCtaTitle}
            </h2>
            <Link
              href="/xarita"
              className="mt-7 inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-white/90"
            >
              {t.home.mapCtaButton} →
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
