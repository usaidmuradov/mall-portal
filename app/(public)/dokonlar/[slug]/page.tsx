import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import ContactLink from "@/components/ContactLink";
import MapPinIcon from "@/components/MapPinIcon";
import Reveal from "@/components/Reveal";
import StoreViewTracker from "@/components/StoreViewTracker";
import { pillGhost, pillGhostSm } from "@/components/pill";
import { formatDate, formatMoney, telegramLink } from "@/lib/format";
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

const labelClass =
  "font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted";

export default async function StorePage({ params }: { params: StoreParams }) {
  const { slug } = await params;
  const { lang, t } = await getDictionary();
  const store = await getStoreBySlug(lang, slug);
  if (!store) notFound();

  const telHref = `tel:${store.phone.replace(/\s+/g, "")}`;
  const zoneLabel = store.zoneCode.toUpperCase();
  const telegram = telegramLink(store.telegramUrl);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <StoreViewTracker storeId={store.id} />
      <Link href="/dokonlar" className={pillGhost}>
        ← {t.store.back}
      </Link>

      <Reveal eager>
        <header className="mt-5 rounded-3xl border border-border bg-surface p-6 shadow-card sm:p-10">
          {store.photoUrl !== "" && (
            <div className="relative mb-6 h-44 overflow-hidden rounded-2xl bg-[#eceae4] sm:h-60">
              <Image
                src={store.photoUrl}
                alt=""
                fill
                priority
                sizes="(min-width: 1152px) 1024px, 100vw"
                className="object-cover [filter:saturate(.55)_contrast(1.02)]"
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white">
              {store.categoryName}
            </span>
            {zoneLabel !== "" && (
              <span className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                {zoneLabel}
              </span>
            )}
          </div>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            {store.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted">
            {store.description}
          </p>

          <dl className="mt-8 grid gap-6 border-t border-border pt-6 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className={labelClass}>{t.store.locationLabel}</dt>
              <dd className="mt-1.5 font-medium">
                {store.floorNumber}-{t.store.floorSuffix}
                {zoneLabel !== "" ? `, ${zoneLabel}` : ""}
                <Link
                  href={`/xarita?floor=${store.floorNumber}&store=${store.slug}`}
                  className={`${pillGhostSm} mt-2 w-fit gap-1.5`}
                >
                  <MapPinIcon className="size-3" />
                  {t.store.viewOnMap} →
                </Link>
              </dd>
            </div>
            <div>
              <dt className={labelClass}>{t.store.hoursLabel}</dt>
              <dd className="mt-1.5 font-medium">{store.hours}</dd>
            </div>
            <div>
              <dt className={labelClass}>{t.store.phoneLabel}</dt>
              <dd className="mt-1.5 font-medium">
                {store.phone !== "" ? (
                  <ContactLink
                    href={telHref}
                    kind="phone"
                    storeId={store.id}
                    className="underline decoration-ink/20 underline-offset-4 transition-colors hover:text-muted"
                  >
                    {store.phone}
                  </ContactLink>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt className={labelClass}>{t.store.telegramLabel}</dt>
              <dd className="mt-1.5 font-medium">
                {telegram.href !== "" ? (
                  <ContactLink
                    href={telegram.href}
                    kind="telegram"
                    storeId={store.id}
                    external
                    className="underline decoration-ink/20 underline-offset-4 transition-colors hover:text-muted"
                  >
                    {telegram.label}
                  </ContactLink>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>
        </header>
      </Reveal>

      {store.promos.length > 0 && (
        <section className="mt-12" aria-labelledby="store-promos">
          <Reveal>
            <h2
              id="store-promos"
              className="font-display text-2xl font-semibold tracking-tight"
            >
              {t.store.promosTitle}
            </h2>
          </Reveal>
          <Reveal
            as="ul"
            delay={60}
            className="reveal-list mt-5 grid gap-4 sm:grid-cols-2"
          >
            {store.promos.map((promo) => (
              <li
                key={promo.id}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <span className="w-fit rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                  {format(t.promos.until, {
                    date: formatDate(promo.endsAt, lang),
                  })}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
                  {promo.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {promo.description}
                </p>
              </li>
            ))}
          </Reveal>
        </section>
      )}

      <section className="mt-12" aria-labelledby="store-products">
        <Reveal>
          <h2
            id="store-products"
            className="font-display text-2xl font-semibold tracking-tight"
          >
            {t.store.productsTitle}
          </h2>
        </Reveal>
        {store.products.length === 0 ? (
          <p className="mt-5 text-sm text-muted">{t.store.noProducts}</p>
        ) : (
          <Reveal
            as="ul"
            delay={60}
            className="reveal-list mt-5 overflow-hidden rounded-2xl border border-border bg-surface"
          >
              {store.products.map((product) => (
                <li
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 last:border-b-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {product.imageUrl !== "" && (
                      <span className="relative block size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-[#eceae4]">
                        <Image
                          src={product.imageUrl}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="font-medium">{product.name}</p>
                      <p
                        className={
                          product.isAvailable
                            ? "mt-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-success"
                            : "mt-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted"
                        }
                      >
                        {product.isAvailable ? t.store.inStock : t.store.outOfStock}
                      </p>
                    </div>
                  </div>
                  <p
                    className={
                      product.isAvailable
                        ? "font-display text-lg font-semibold tracking-tight"
                        : "font-display text-lg font-semibold tracking-tight text-muted line-through"
                    }
                  >
                    {formatMoney(product.price, t.common.currency)}
                  </p>
                </li>
              ))}
          </Reveal>
        )}
      </section>
    </div>
  );
}
