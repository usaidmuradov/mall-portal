import Link from "next/link";

import HomeHero from "@/components/HomeHero";
import PromoCard from "@/components/PromoCard";
import Reveal from "@/components/Reveal";
import StoreCard from "@/components/StoreCard";
import VisitStrip from "@/components/VisitStrip";
import { pillGhost } from "@/components/pill";
import { formatDate } from "@/lib/format";
import { pickDailyStores } from "@/lib/home";
import { mallIsOpenNow, tashkentToday } from "@/lib/hours";
import { format, getDictionary } from "@/lib/i18n";
import { publicAssetExists } from "@/lib/public-assets";
import {
  getActivePromos,
  getCatalogStores,
  getFloors,
  getHomeCategories,
  getStoresCount,
} from "@/lib/queries";

export default async function HomePage() {
  const { lang, t } = await getDictionary();
  const [categories, promos, storesCount, floors, allStores] = await Promise.all(
    [
      getHomeCategories(lang),
      getActivePromos(lang, 6),
      getStoresCount(),
      getFloors(lang),
      getCatalogStores(lang, { q: "", category: "", floor: "" }),
    ],
  );
  const stores = pickDailyStores(allStores, tashkentToday(), 6);
  const open = mallIsOpenNow();
  const hasImage = publicAssetExists("/images/mall/hero.jpg");
  const hasMobileImage = publicAssetExists("/images/mall/hero-mobile.jpg");
  const hasVideo = publicAssetExists("/video/hero.mp4");

  return (
    <div>
      <HomeHero
        t={t}
        lang={lang}
        storesCount={storesCount}
        hasImage={hasImage}
        hasMobileImage={hasMobileImage}
        hasVideo={hasVideo}
        stats={[
          { label: t.home.statsStores, value: storesCount },
          { label: t.home.statsFloors, value: floors.length },
          { label: t.home.statsCategories, value: categories.length },
        ]}
      />

      <VisitStrip t={t} open={open} />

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
          <Link href="/dokonlar" className={`${pillGhost} shrink-0`}>
            {t.home.allStores} →
          </Link>
        </Reveal>
        <Reveal
          as="ul"
          delay={80}
          className="reveal-list mt-6 grid grid-cols-2 gap-3 md:grid-cols-3"
        >
          {categories.map((category) => (
            <li key={category.id} className="flex">
              <Link
                href={`/dokonlar?category=${category.slug}`}
                className="group flex h-full min-h-24 w-full flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-ink hover:shadow-lift sm:p-5"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="font-display text-base font-semibold tracking-tight sm:text-lg">
                    {category.name}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                  >
                    →
                  </span>
                </span>
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                  {format(t.home.categoryCount, { count: category.count })}
                </span>
              </Link>
            </li>
          ))}
        </Reveal>
      </section>

      {stores.length > 0 && (
        <section
          aria-labelledby="home-stores"
          className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6"
        >
          <Reveal className="flex items-end justify-between gap-4">
            <h2
              id="home-stores"
              className="font-display text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              {t.home.storesTitle}
            </h2>
            <Link href="/dokonlar" className={`${pillGhost} shrink-0`}>
              {t.home.allStores} →
            </Link>
          </Reveal>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <StoreCard key={store.id} store={store} t={t} />
            ))}
          </ul>
        </section>
      )}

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
          <Link href="/aksiyalar" className={`${pillGhost} shrink-0`}>
            {t.home.allPromos} →
          </Link>
        </Reveal>
        {promos.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
            {t.promos.empty}
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
