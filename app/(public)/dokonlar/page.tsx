import type { Metadata } from "next";
import Link from "next/link";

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
    "mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent-soft";

  return (
    <div className="mx-auto w-full max-w-5xl px-4">
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">
        {t.catalog.title}
      </h1>

      <form
        method="get"
        role="search"
        className="mt-6 grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto] sm:items-end"
      >
        <div className="min-w-0">
          <label
            htmlFor="catalog-q"
            className="block text-xs font-medium text-muted"
          >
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
          <label
            htmlFor="catalog-category"
            className="block text-xs font-medium text-muted"
          >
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
          <label
            htmlFor="catalog-floor"
            className="block text-xs font-medium text-muted"
          >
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
          className="h-10 rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
        >
          {t.catalog.apply}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-sm text-muted" role="status">
          {format(t.catalog.found, { count: stores.length })}
        </p>
        {hasFilters && (
          <Link
            href="/dokonlar"
            className="text-sm font-medium text-accent hover:text-accent-dark"
          >
            {t.catalog.reset}
          </Link>
        )}
      </div>

      {stores.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          {t.catalog.empty}
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <StoreCard key={store.id} store={store} t={t} />
          ))}
        </ul>
      )}
    </div>
  );
}
