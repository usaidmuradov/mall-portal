import Image from "next/image";
import Link from "next/link";

import { saveStoreAction } from "@/lib/admin/actions";
import type {
  AdminCategory,
  AdminFloor,
  AdminStore,
  AdminZone,
} from "@/lib/admin/queries";
import type { Dictionary } from "@/lib/i18n";

import { adminErrorText } from "./error-text";
import SelectField from "./SelectField";
import StoreLocationFields from "./StoreLocationFields";
import {
  adminBtn,
  adminBtnGhost,
  adminCard,
  adminErrorBox,
  adminInput,
  adminLabel,
  adminTextarea,
} from "./styles";

type StoreEditorProps = {
  t: Dictionary;
  categories: AdminCategory[];
  floors: AdminFloor[];
  zones: AdminZone[];
  store?: AdminStore;
  errorCode?: string;
};

/**
 * Create / edit form for a store (plain server-rendered form → Server Action;
 * errors come back as `?xato=<code>`). `search_text` is rebuilt in the action.
 */
export default function StoreEditor({
  t,
  categories,
  floors,
  zones,
  store,
  errorCode,
}: StoreEditorProps) {
  return (
    <form action={saveStoreAction} encType="multipart/form-data" className={adminCard}>
      <input type="hidden" name="id" value={store?.id ?? 0} />
      {errorCode && (
        <p role="alert" className={`${adminErrorBox} mb-5 mt-0`}>
          {adminErrorText(t, errorCode)}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="store-slug" className={adminLabel}>
            {t.admin.fSlug}
          </label>
          <input
            id="store-slug"
            name="slug"
            defaultValue={store?.slug ?? ""}
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={60}
            className={adminInput}
          />
        </div>
        <label className="flex items-center gap-2.5 self-end pb-3 text-sm">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={store?.is_active ?? true}
            className="h-4 w-4 accent-ink"
          />
          {t.admin.fActive}
        </label>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="store-name-uz" className={adminLabel}>
            {t.admin.fNameUz}
          </label>
          <input
            id="store-name-uz"
            name="name_uz"
            defaultValue={store?.name_uz ?? ""}
            required
            maxLength={80}
            className={adminInput}
          />
        </div>
        <div>
          <label htmlFor="store-name-ru" className={adminLabel}>
            {t.admin.fNameRu}
          </label>
          <input
            id="store-name-ru"
            name="name_ru"
            defaultValue={store?.name_ru ?? ""}
            required
            maxLength={80}
            className={adminInput}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="store-category" className={adminLabel}>
            {t.admin.fCategory}
          </label>
          <SelectField
            id="store-category"
            name="category_id"
            ariaLabel={t.admin.fCategory}
            placeholder={t.admin.fChoose}
            defaultValue={store ? String(store.category_id) : ""}
            options={categories.map((category) => ({
              value: String(category.id),
              label: `${category.name_uz} / ${category.name_ru}`,
            }))}
          />
        </div>
        <div className="sm:col-span-2">
          <StoreLocationFields
            floorLabel={t.admin.fFloor}
            zoneLabel={t.admin.fZone}
            chooseLabel={t.admin.fChoose}
            zoneNoneLabel={t.admin.fZoneNone}
            zoneNoFreeLabel={t.admin.zoneNoFree}
            zoneMapHint={t.admin.zoneMapHint}
            floors={floors.map((floor) => ({
              value: String(floor.id),
              label: `${floor.number}-${t.catalog.floorSuffix}`,
            }))}
            zones={zones
              .filter(
                (zone) => !zone.storeSlug || zone.storeSlug === store?.slug,
              )
              .map((zone) => ({
                value: String(zone.id),
                label: `${zone.code} · ${zone.floorNumber}-${t.catalog.floorSuffix}`,
                floor: String(zone.floor_id),
              }))}
            floorDefault={store ? String(store.floor_id) : ""}
            zoneDefault={store?.zone_id ? String(store.zone_id) : ""}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="store-desc-uz" className={adminLabel}>
            {t.admin.fDescUz}
          </label>
          <textarea
            id="store-desc-uz"
            name="description_uz"
            defaultValue={store?.description_uz ?? ""}
            maxLength={400}
            className={adminTextarea}
          />
        </div>
        <div>
          <label htmlFor="store-desc-ru" className={adminLabel}>
            {t.admin.fDescRu}
          </label>
          <textarea
            id="store-desc-ru"
            name="description_ru"
            defaultValue={store?.description_ru ?? ""}
            maxLength={400}
            className={adminTextarea}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="store-phone" className={adminLabel}>
            {t.admin.fPhone}
          </label>
          <input
            id="store-phone"
            name="phone"
            defaultValue={store?.phone ?? ""}
            maxLength={40}
            className={adminInput}
          />
        </div>
        <div>
          <label htmlFor="store-telegram" className={adminLabel}>
            {t.admin.fTelegram}
          </label>
          <input
            id="store-telegram"
            name="telegram_url"
            defaultValue={store?.telegram_url ?? ""}
            maxLength={120}
            placeholder="https://t.me/..."
            className={adminInput}
          />
        </div>
        <div>
          <label htmlFor="store-hours" className={adminLabel}>
            {t.admin.fHours}
          </label>
          <input
            id="store-hours"
            name="hours"
            defaultValue={store?.hours ?? ""}
            maxLength={60}
            className={adminInput}
          />
        </div>
      </div>

      {store && (
        <div className="mt-6">
          <p className={adminLabel}>{t.admin.fPhoto}</p>
          <div className="mt-2 flex flex-wrap items-start gap-4">
            {store.photo_url !== "" ? (
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-[#eceae4]">
                <Image
                  src={store.photo_url}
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
                name="photo_file"
                accept="image/jpeg,image/png,image/webp"
                className="block text-sm"
              />
              {store.photo_url !== "" && (
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="photo_remove"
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
        <Link href="/admin/dokonlar" className={adminBtnGhost}>
          {t.admin.cancel}
        </Link>
      </div>
    </form>
  );
}
