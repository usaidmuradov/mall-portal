import type { Metadata } from "next";
import Link from "next/link";

import Reveal from "@/components/Reveal";
import StoreCard from "@/components/StoreCard";
import { format, getDictionary } from "@/lib/i18n";
import { getCatalogStores, getCategories, getFloors } from "@/lib/queries";

type CatalogSearchParams = {
  q?: string | string[];
  category?: string | string[];
  floor?: string | string[];
};

function single(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.catalog.title} — newmall` };
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const { lang, t } = await getDictionary();
  const params = await searchParams;
  const filters = {
    q: single(params.q).trim(),
    category: single(params.category),
    floor: single(params.floor),
  };

  const [categories, floors, stores] = await Promise.all([
    getCategories(lang),
    getFloors(lang),
    getCatalogStores(lang, filters),
  ]);

  const hasFilters =
    filters.q !== "" || filters.category !== "" || filters.floor !== "";

  const fieldClass =
    "mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-sm outline-none transition-colors focus:border-ink";
  const labelClass =
    "block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <Reveal>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          newmall<span className="text-accent">.</span> / {t.nav.stores}
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {t.catalog.title}
        </h1>
      </Reveal>

      <form
        method="get"
        role="search"
        className="mt-8 grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-end sm:p-5"
      >
        <div className="min-w-0">
          <label htmlFor="catalog-q" className={labelClass}>
            {t.catalog.searchLabel}
          </label>
          <input
            id="catalog-q"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder={t.catalog.searchPlaceholder}
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="catalog-category" className={labelClass}>
            {t.catalog.categoryLabel}
          </label>
          <select
            id="catalog-category"
            name="category"
            defaultValue={filters.category}
            className={fieldClass}
          >
            <option value="">{t.catalog.categoryAll}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="catalog-floor" className={labelClass}>
            {t.catalog.floorLabel}
          </label>
          <select
            id="catalog-floor"
            name="floor"
            defaultValue={filters.floor}
            className={fieldClass}
          >
            <option value="">{t.catalog.floorAll}</option>
            {floors.map((floor) => (
              <option key={floor.id} value={String(floor.number)}>
                {floor.number}-{t.catalog.floorSuffix}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="h-11 rounded-xl bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
        >
          {t.catalog.apply}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p
          role="status"
          className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
        >
          {format(t.catalog.found, { count: stores.length })}
        </p>
        {hasFilters && (
          <Link
            href="/dokonlar"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-accent transition-colors hover:text-accent-dark"
          >
            {t.catalog.reset}
          </Link>
        )}
      </div>

      {stores.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
          {t.catalog.empty}
        </p>
      ) : (
        <Reveal
          as="ul"
          className="reveal-list mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {stores.map((store) => (
            <StoreCard key={store.id} store={store} t={t} />
          ))}
        </Reveal>
      )}
    </div>
  );
}
