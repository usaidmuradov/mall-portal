import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  adminBtn,
  adminBtnSm,
  adminCard,
  adminErrorBox,
  adminInput,
  adminInputSm,
  adminLabel,
} from "@/components/admin/styles";
import ImageField from "@/components/admin/ImageField";
import StoreHeader from "@/components/tenant/StoreHeader";
import { requireTenant } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";
import {
  submitProductAddAction,
  submitProductUpdateAction,
} from "@/lib/tenant/actions";
import { getTenantStoreForEdit } from "@/lib/tenant/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.cabinet.productsTitle} — newmall` };
}

export default async function TenantProductsPage({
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

  return (
    <section>
      <StoreHeader
        t={t}
        store={store}
        active="products"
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

      <form action={submitProductAddAction} className={`${adminCard} mt-6`}>
        <input type="hidden" name="store_id" value={store.id} />
        <input type="hidden" name="form_page" value="products" />
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
          {t.cabinet.productNew}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_8rem_auto] sm:items-end">
          <div>
            <label htmlFor="np-uz" className={adminLabel}>
              {t.cabinet.fNameUz}
            </label>
            <input
              id="np-uz"
              name="name_uz"
              required
              maxLength={80}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="np-ru" className={adminLabel}>
              {t.cabinet.fNameRu}
            </label>
            <input
              id="np-ru"
              name="name_ru"
              required
              maxLength={80}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="np-price" className={adminLabel}>
              {t.cabinet.fPrice}
            </label>
            <input
              id="np-price"
              name="price"
              type="number"
              min={1}
              required
              className={adminInput}
            />
          </div>
          <button type="submit" className={adminBtn}>
            {t.cabinet.submit}
          </button>
        </div>
        <div className="mt-4">
          <ImageField
            name="image_file"
            removeName="image_remove_tenant"
            currentUrl=""
            t={t}
            note={t.cabinet.photoHint}
          />
        </div>
      </form>

      <section className="mt-8" aria-labelledby="tenant-products">
        <h3
          id="tenant-products"
          className="font-display text-lg font-semibold tracking-tight"
        >
          {t.cabinet.productsTitle} ({store.products.length})
        </h3>
        {store.products.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
            {t.cabinet.noProducts}
          </p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {store.products.map((product) => (
              <li key={product.id} className={`${adminCard} p-4`}>
                <form
                  action={submitProductUpdateAction}
                  className="flex flex-wrap items-end gap-3"
                >
                  <input type="hidden" name="store_id" value={store.id} />
                  <input type="hidden" name="form_page" value="products" />
                  <input type="hidden" name="product_id" value={product.id} />
                  <div className="min-w-36 flex-1">
                    <label htmlFor={`p-uz-${product.id}`} className={adminLabel}>
                      {t.cabinet.fNameUz}
                    </label>
                    <input
                      id={`p-uz-${product.id}`}
                      name="name_uz"
                      defaultValue={product.name_uz}
                      required
                      maxLength={80}
                      className={adminInputSm}
                    />
                  </div>
                  <div className="min-w-36 flex-1">
                    <label htmlFor={`p-ru-${product.id}`} className={adminLabel}>
                      {t.cabinet.fNameRu}
                    </label>
                    <input
                      id={`p-ru-${product.id}`}
                      name="name_ru"
                      defaultValue={product.name_ru}
                      required
                      maxLength={80}
                      className={adminInputSm}
                    />
                  </div>
                  <div className="w-32">
                    <label
                      htmlFor={`p-price-${product.id}`}
                      className={adminLabel}
                    >
                      {t.cabinet.fPrice}
                    </label>
                    <input
                      id={`p-price-${product.id}`}
                      name="price"
                      type="number"
                      min={1}
                      defaultValue={product.price}
                      required
                      className={adminInputSm}
                    />
                  </div>
                  <label className="flex h-9 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="is_available"
                      defaultChecked={product.isAvailable}
                      className="h-4 w-4 accent-ink"
                    />
                    {t.cabinet.fAvailable}
                  </label>
                  <ImageField
                    name="image_file"
                    removeName="image_remove_tenant"
                    currentUrl={product.imageUrl}
                    t={t}
                    note={t.cabinet.photoHint}
                  />
                  <button type="submit" className={adminBtnSm}>
                    {t.cabinet.submit}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
