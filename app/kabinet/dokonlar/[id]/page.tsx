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
import { requireTenant } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";
import { submitStoreFieldsAction } from "@/lib/tenant/actions";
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
        active="details"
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

      <form action={submitStoreFieldsAction} className={`${adminCard} mt-6`}>
        <input type="hidden" name="store_id" value={store.id} />
        <input type="hidden" name="form_page" value="details" />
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
          <p className={adminLabel}>{t.admin.fPhoto}</p>
          <div className="mt-2">
            <ImageField
              name="photo_file"
              removeName="photo_remove_tenant"
              currentUrl={store.photoUrl}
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
