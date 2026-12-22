import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  adminBtn,
  adminBtnSm,
  adminCard,
  adminErrorBox,
  adminInput,
  adminInputSm,
  adminLabel,
  adminTextarea,
} from "@/components/admin/styles";
import { toLocalInput } from "@/lib/admin/validation";
import { requireTenant } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import {
  submitProductAddAction,
  submitProductUpdateAction,
  submitPromoCreateAction,
  submitStoreFieldsAction,
} from "@/lib/tenant/actions";
import { getTenantStoreForEdit } from "@/lib/tenant/queries";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.cabinet.manageTitle} — newmall` };
}

function requestSummary(kind: string, payload: Record<string, unknown>): string {
  const text = (key: string) =>
    typeof payload[key] === "string" ? (payload[key] as string) : "";
  if (kind === "store_update") return text("name_uz");
  if (kind === "product_add" || kind === "product_update") {
    return `${text("name_uz")} · ${String(payload.price ?? "")}`;
  }
  if (kind === "promo_create") return text("title_uz");
  return "";
}

export default async function TenantStorePage({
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
  const statusLabel: Record<string, string> = {
    pending: t.cabinet.stPending,
    approved: t.cabinet.stApproved,
    rejected: t.cabinet.stRejected,
  };
  const kindLabel: Record<string, string> = {
    store_update: t.cabinet.kindStore,
    product_add: t.cabinet.kindProductAdd,
    product_update: t.cabinet.kindProductUpdate,
    promo_create: t.cabinet.kindPromo,
  };
  const now = new Date();
  const defaultStart = toLocalInput(now.toISOString());
  const defaultEnd = toLocalInput(
    new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString(),
  );
  const errorText =
    query.xato === "input" ? t.cabinet.errInput : t.cabinet.errSave;

  return (
    <section>
      <Link
        href="/kabinet"
        className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-foreground"
      >
        ← {t.cabinet.backStores}
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            {store.name}{" "}
            <span className="font-mono text-sm text-muted">/ {store.slug}</span>
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            {t.cabinet.fieldsHint}
          </p>
        </div>
        <Link
          href={`/dokonlar/${store.slug}`}
          className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-muted"
        >
          {t.cabinet.publicPage} →
        </Link>
      </div>

      {query.yuborildi && (
        <p role="status" className={adminErrorBox}>
          {t.cabinet.sent}
        </p>
      )}
      {query.xato && (
        <p role="alert" className={adminErrorBox}>
          {errorText}
        </p>
      )}

      <form action={submitStoreFieldsAction} className={`${adminCard} mt-6`}>
        <input type="hidden" name="store_id" value={store.id} />
        <h3 className="font-display text-lg font-semibold tracking-tight">
          {t.cabinet.fieldsTitle}
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ts-name-uz" className={adminLabel}>
              {t.cabinet.fNameUz}
            </label>
            <input
              id="ts-name-uz"
              name="name_uz"
              defaultValue={store.name_uz}
              required
              maxLength={80}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="ts-name-ru" className={adminLabel}>
              {t.cabinet.fNameRu}
            </label>
            <input
              id="ts-name-ru"
              name="name_ru"
              defaultValue={store.name_ru}
              required
              maxLength={80}
              className={adminInput}
            />
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ts-desc-uz" className={adminLabel}>
              {t.cabinet.fDescUz}
            </label>
            <textarea
              id="ts-desc-uz"
              name="description_uz"
              defaultValue={store.description_uz}
              maxLength={400}
              className={adminTextarea}
            />
          </div>
          <div>
            <label htmlFor="ts-desc-ru" className={adminLabel}>
              {t.cabinet.fDescRu}
            </label>
            <textarea
              id="ts-desc-ru"
              name="description_ru"
              defaultValue={store.description_ru}
              maxLength={400}
              className={adminTextarea}
            />
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="ts-phone" className={adminLabel}>
              {t.cabinet.fPhone}
            </label>
            <input
              id="ts-phone"
              name="phone"
              defaultValue={store.phone}
              maxLength={40}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="ts-telegram" className={adminLabel}>
              {t.cabinet.fTelegram}
            </label>
            <input
              id="ts-telegram"
              name="telegram_url"
              defaultValue={store.telegram_url}
              maxLength={120}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="ts-hours" className={adminLabel}>
              {t.cabinet.fHours}
            </label>
            <input
              id="ts-hours"
              name="hours"
              defaultValue={store.hours}
              maxLength={60}
              className={adminInput}
            />
          </div>
        </div>
        <div className="mt-6">
          <button type="submit" className={adminBtn}>
            {t.cabinet.submit}
          </button>
        </div>
      </form>

      <section className="mt-10" aria-labelledby="tenant-products">
        <h3
          id="tenant-products"
          className="font-display text-lg font-semibold tracking-tight"
        >
          {t.cabinet.productsTitle}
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
                  <button type="submit" className={adminBtnSm}>
                    {t.cabinet.submit}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <form action={submitProductAddAction} className={`${adminCard} mt-4`}>
          <input type="hidden" name="store_id" value={store.id} />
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
        </form>
      </section>

      <form action={submitPromoCreateAction} className={`${adminCard} mt-10`}>
        <input type="hidden" name="store_id" value={store.id} />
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
          <button type="submit" className={adminBtn}>
            {t.cabinet.submit}
          </button>
        </div>
      </form>

      <section className="mt-10" aria-labelledby="tenant-requests">
        <h3
          id="tenant-requests"
          className="font-display text-lg font-semibold tracking-tight"
        >
          {t.cabinet.requestsTitle}
        </h3>
        {store.requests.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
            {t.cabinet.reqEmpty}
          </p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
            {store.requests.map((request) => (
              <li
                key={request.id}
                className="border-b border-border px-5 py-3.5 last:border-b-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">
                    {kindLabel[request.kind] ?? request.kind}
                    <span className="ml-2 font-mono text-[11px] font-normal text-muted">
                      {requestSummary(request.kind, request.payload)}
                    </span>
                  </p>
                  <span
                    className={
                      request.status === "approved"
                        ? "rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white"
                        : "rounded-full border border-ink/15 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted"
                    }
                  >
                    {statusLabel[request.status] ?? request.status}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {formatDate(request.createdAt, lang)}
                </p>
                {request.reviewNote !== "" && (
                  <p className="mt-2 text-sm text-muted">
                    {t.cabinet.noteLabel}: {request.reviewNote}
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
