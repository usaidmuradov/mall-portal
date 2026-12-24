import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  adminBtn,
  adminCard,
  adminErrorBox,
  adminInput,
  adminLabel,
  adminTextarea,
} from "@/components/admin/styles";
import ImageField from "@/components/admin/ImageField";
import StoreHeader from "@/components/tenant/StoreHeader";
import { toLocalInput } from "@/lib/admin/validation";
import { requireTenant } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { format, getDictionary } from "@/lib/i18n";
import { submitPromoCreateAction } from "@/lib/tenant/actions";
import { getTenantStoreForEdit } from "@/lib/tenant/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.cabinet.promosTab} — newmall` };
}

export default async function TenantPromosPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ xato?: string; yuborildi?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireTenant();
  const { id } = await params;
  const storeId = Number(id);
  if (!Number.isInteger(storeId) || storeId <= 0) notFound();

  const store = await getTenantStoreForEdit(lang, user.id, storeId);
  if (!store) notFound();
  const query = await searchParams;
  const errorText =
    query.xato === "input"
      ? t.cabinet.errInput
      : query.xato === "photo"
        ? t.admin.errPhoto
        : t.cabinet.errSave;
  const now = new Date();
  const defaultStart = toLocalInput(now.toISOString());
  const defaultEnd = toLocalInput(
    new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString(),
  );

  return (
    <section>
      <StoreHeader
        t={t}
        store={store}
        active="promos"
        productCount={store.products.length}
        promoCount={store.promos.length}
      />

      {query.yuborildi && (
        <p role="status" className={`${adminErrorBox} mt-5`}>
          {t.cabinet.sent}
        </p>
      )}
      {query.xato && (
        <p role="alert" className={`${adminErrorBox} mt-5`}>
          {errorText}
        </p>
      )}

      <form action={submitPromoCreateAction} className={`${adminCard} mt-6`}>
        <input type="hidden" name="store_id" value={store.id} />
        <input type="hidden" name="form_page" value="promos" />
        <h3 className="font-display text-lg font-semibold tracking-tight">
          {t.cabinet.promosTitle}
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tp-title-uz" className={adminLabel}>
              {t.cabinet.fTitleUz}
            </label>
            <input
              id="tp-title-uz"
              name="title_uz"
              required
              maxLength={80}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="tp-title-ru" className={adminLabel}>
              {t.cabinet.fTitleRu}
            </label>
            <input
              id="tp-title-ru"
              name="title_ru"
              required
              maxLength={80}
              className={adminInput}
            />
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tp-desc-uz" className={adminLabel}>
              {t.cabinet.fDescUz}
            </label>
            <textarea
              id="tp-desc-uz"
              name="description_uz"
              maxLength={300}
              className={adminTextarea}
            />
          </div>
          <div>
            <label htmlFor="tp-desc-ru" className={adminLabel}>
              {t.cabinet.fDescRu}
            </label>
            <textarea
              id="tp-desc-ru"
              name="description_ru"
              maxLength={300}
              className={adminTextarea}
            />
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tp-start" className={adminLabel}>
              {t.cabinet.fStartsAt}
            </label>
            <input
              id="tp-start"
              name="starts_at"
              type="datetime-local"
              required
              defaultValue={defaultStart}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="tp-end" className={adminLabel}>
              {t.cabinet.fEndsAt}
            </label>
            <input
              id="tp-end"
              name="ends_at"
              type="datetime-local"
              required
              defaultValue={defaultEnd}
              className={adminInput}
            />
          </div>
        </div>
        <div className="mt-6">
          <p className={adminLabel}>{t.admin.fPhoto}</p>
          <div className="mt-2">
            <ImageField
              name="image_file"
              removeName="image_remove_tenant"
              currentUrl=""
              t={t}
              note={t.cabinet.photoHint}
            />
          </div>
        </div>
        <div className="mt-6">
          <button type="submit" className={adminBtn}>
            {t.cabinet.submit}
          </button>
        </div>
      </form>

      <section className="mt-8" aria-labelledby="tenant-promos">
        <h3
          id="tenant-promos"
          className="font-display text-lg font-semibold tracking-tight"
        >
          {t.cabinet.promosListTitle} ({store.promos.length})
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">{t.cabinet.promosHint}</p>
        {store.promos.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
            {t.promos.empty}
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {store.promos.map((promo) => (
              <li
                key={promo.id}
                className="rounded-2xl border border-border bg-surface p-6 shadow-card"
              >
                <span className="w-fit rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                  {format(t.promos.until, {
                    date: formatDate(promo.endsAt, lang),
                  })}
                </span>
                <h4 className="mt-4 font-display text-lg font-semibold tracking-tight">
                  {promo.title}
                </h4>
                {promo.description !== "" && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {promo.description}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
