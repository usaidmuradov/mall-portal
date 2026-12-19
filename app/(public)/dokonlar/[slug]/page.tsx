import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDate, formatMoney } from "@/lib/format";
import { format, getDictionary } from "@/lib/i18n";
import { getStoreBySlug } from "@/lib/queries";

type StoreParams = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: StoreParams;
}): Promise<Metadata> {
  const { slug } = await params;
  const { lang, t } = await getDictionary();
  const store = await getStoreBySlug(lang, slug);
  if (!store) return { title: `${t.store.notFoundTitle} — newmall` };
  return { title: `${store.name} — newmall`, description: store.description };
}

export default async function StorePage({ params }: { params: StoreParams }) {
  const { slug } = await params;
  const { lang, t } = await getDictionary();
  const store = await getStoreBySlug(lang, slug);
  if (!store) notFound();

  const telHref = `tel:${store.phone.replace(/\s+/g, "")}`;
  const zoneLabel = store.zoneCode.toUpperCase();

  return (
    <div className="mx-auto w-full max-w-5xl px-4">
      <Link
        href="/dokonlar"
        className="mt-6 inline-block text-sm font-medium text-accent hover:text-accent-dark"
      >
        ← {t.store.back}
      </Link>

      <header className="mt-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent-dark">
            {store.categoryName}
          </span>
          {zoneLabel !== "" && (
            <span className="rounded-full border border-border px-2.5 py-0.5 font-medium text-muted">
              {zoneLabel}
            </span>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          {store.name}
        </h1>
        <p className="mt-2 max-w-2xl text-muted">{store.description}</p>

        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-muted">{t.store.locationLabel}</dt>
            <dd className="mt-1 font-medium">
              {store.floorNumber}-{t.store.floorSuffix}
              {zoneLabel !== "" ? `, ${zoneLabel}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t.store.hoursLabel}</dt>
            <dd className="mt-1 font-medium">{store.hours}</dd>
          </div>
          <div>
            <dt className="text-muted">{t.store.phoneLabel}</dt>
            <dd className="mt-1 font-medium">
              {store.phone !== "" ? (
                <a href={telHref} className="text-accent hover:text-accent-dark">
                  {store.phone}
                </a>
              ) : (
                "—"
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t.store.telegramLabel}</dt>
            <dd className="mt-1 font-medium">
              {store.telegramUrl !== "" ? (
                <a
                  href={store.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:text-accent-dark"
                >
                  {t.footer.telegram}
                </a>
              ) : (
                "—"
              )}
            </dd>
          </div>
        </dl>
      </header>

      {store.promos.length > 0 && (
        <section className="mt-8" aria-labelledby="store-promos">
          <h2 id="store-promos" className="text-xl font-semibold tracking-tight">
            {t.store.promosTitle}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {store.promos.map((promo) => (
              <li
                key={promo.id}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <span className="w-fit rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-dark">
                  {format(t.promos.until, { date: formatDate(promo.endsAt, lang) })}
                </span>
                <h3 className="mt-3 font-semibold">{promo.title}</h3>
                <p className="mt-1 text-sm text-muted">{promo.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8" aria-labelledby="store-products">
        <h2 id="store-products" className="text-xl font-semibold tracking-tight">
          {t.store.productsTitle}
        </h2>
        {store.products.length === 0 ? (
          <p className="mt-4 text-sm text-muted">{t.store.noProducts}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
            {store.products.map((product) => (
              <li
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"
              >
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p
                    className={
                      product.isAvailable
                        ? "text-xs font-medium text-accent"
                        : "text-xs text-muted"
                    }
                  >
                    {product.isAvailable ? t.store.inStock : t.store.outOfStock}
                  </p>
                </div>
                <p
                  className={
                    product.isAvailable
                      ? "font-semibold"
                      : "font-semibold text-muted line-through"
                  }
                >
                  {formatMoney(product.price, t.common.currency)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
