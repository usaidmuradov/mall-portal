import Image from "next/image";
import Link from "next/link";

import { savePromoAction } from "@/lib/admin/actions";
import type { AdminPromo, AdminStoreListItem } from "@/lib/admin/queries";
import { toLocalInput } from "@/lib/admin/validation";
import type { Dictionary } from "@/lib/i18n";

import { adminErrorText } from "./error-text";
import SelectField from "./SelectField";
import {
  adminBtn,
  adminBtnGhost,
  adminCard,
  adminErrorBox,
  adminInput,
  adminLabel,
  adminTextarea,
} from "./styles";

type PromoEditorProps = {
  t: Dictionary;
  stores: AdminStoreListItem[];
  promo?: AdminPromo;
  errorCode?: string;
};

/** Create / edit form for a promo (window: starts_at <= now <= ends_at). */
export default function PromoEditor({
  t,
  stores,
  promo,
  errorCode,
}: PromoEditorProps) {
  const now = new Date();
  const defaultStart = toLocalInput(now.toISOString());
  const defaultEnd = toLocalInput(
    new Date(now.getTime() + 7 * 24 * 3600 * 1000).toISOString(),
  );

  return (
    <form action={savePromoAction} encType="multipart/form-data" className={adminCard}>
      <input type="hidden" name="id" value={promo?.id ?? 0} />
      {errorCode && (
        <p role="alert" className={`${adminErrorBox} mb-5 mt-0`}>
          {adminErrorText(t, errorCode)}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="promo-store" className={adminLabel}>
            {t.admin.fStore}
          </label>
          <SelectField
            id="promo-store"
            name="store_id"
            ariaLabel={t.admin.fStore}
            placeholder={t.admin.fChoose}
            defaultValue={promo ? String(promo.store_id) : ""}
            options={stores.map((store) => ({
              value: String(store.id),
              label: `${store.name} (${store.slug})`,
            }))}
          />
        </div>
        <label className="flex items-center gap-2.5 self-end pb-3 text-sm">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={promo?.is_active ?? true}
            className="h-4 w-4 accent-ink"
          />
          {t.admin.fActive}
        </label>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="promo-title-uz" className={adminLabel}>
            {t.admin.fTitleUz}
          </label>
          <input
            id="promo-title-uz"
            name="title_uz"
            defaultValue={promo?.title_uz ?? ""}
            required
            maxLength={80}
            className={adminInput}
          />
        </div>
        <div>
          <label htmlFor="promo-title-ru" className={adminLabel}>
            {t.admin.fTitleRu}
          </label>
          <input
            id="promo-title-ru"
            name="title_ru"
            defaultValue={promo?.title_ru ?? ""}
            required
            maxLength={80}
            className={adminInput}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="promo-desc-uz" className={adminLabel}>
            {t.admin.fDescUz}
          </label>
          <textarea
            id="promo-desc-uz"
            name="description_uz"
            defaultValue={promo?.description_uz ?? ""}
            maxLength={300}
            className={adminTextarea}
          />
        </div>
        <div>
          <label htmlFor="promo-desc-ru" className={adminLabel}>
            {t.admin.fDescRu}
          </label>
          <textarea
            id="promo-desc-ru"
            name="description_ru"
            defaultValue={promo?.description_ru ?? ""}
            maxLength={300}
            className={adminTextarea}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="promo-start" className={adminLabel}>
            {t.admin.fStartsAt}
          </label>
          <input
            id="promo-start"
            name="starts_at"
            type="datetime-local"
            required
            defaultValue={
              promo ? toLocalInput(promo.starts_at) : defaultStart
            }
            className={adminInput}
          />
        </div>
        <div>
          <label htmlFor="promo-end" className={adminLabel}>
            {t.admin.fEndsAt}
          </label>
          <input
            id="promo-end"
            name="ends_at"
            type="datetime-local"
            required
            defaultValue={promo ? toLocalInput(promo.ends_at) : defaultEnd}
            className={adminInput}
          />
        </div>
      </div>

      {promo && (
        <div className="mt-6">
          <p className={adminLabel}>{t.admin.fPhoto}</p>
          <div className="mt-2 flex flex-wrap items-start gap-4">
            {promo.image_url !== "" ? (
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-[#eceae4]">
                <Image
                  src={promo.image_url}
                  alt=""
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>
            ) : (
              <p className="text-sm text-muted">{t.admin.photoNone}</p>
            )}
            <div className="min-w-0">
              <input
                type="file"
                name="image_file"
                accept="image/jpeg,image/png,image/webp"
                className="block text-sm"
              />
              {promo.image_url !== "" && (
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="image_remove"
                    className="h-4 w-4 accent-ink"
                  />
                  {t.admin.fPhotoRemove}
                </label>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" className={adminBtn}>
          {t.admin.save}
        </button>
        <Link href="/admin/aksiyalar" className={adminBtnGhost}>
          {t.admin.cancel}
        </Link>
      </div>
    </form>
  );
}
