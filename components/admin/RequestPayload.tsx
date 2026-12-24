import Image from "next/image";

import {
  productFieldChanges,
  storeFieldChanges,
  type ProductFieldKey,
  type StoreFieldKey,
} from "@/lib/admin/diff";
import type { AdminRequest } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";
import type { Dictionary, Lang } from "@/lib/i18n";

function text(payload: Record<string, unknown>, key: string): string {
  const value = payload[key];
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

/** Small image preview for image fields in the moderation cards (Stage 6.3). */
function MediaThumb({ url }: { url: string }) {
  if (url === "") return <span>—</span>;
  return (
    <span className="relative inline-block h-14 w-20 overflow-hidden rounded-lg border border-border bg-[#eceae4] align-middle">
      <Image src={url} alt="" fill sizes="80px" className="object-cover" />
    </span>
  );
}

function DiffBlock({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; before: string; after: string; media?: boolean }[];
}) {
  return (
    <div className="mt-3">
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
        {title} ({rows.length})
      </p>
      <dl className="mt-2 grid gap-y-2 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-wrap items-center gap-2">
            <dt className="w-40 shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {row.label}
            </dt>
            <dd className="min-w-0 break-words">
              {row.media ? (
                <span className="flex flex-wrap items-center gap-2">
                  <span className="opacity-60">
                    <MediaThumb url={row.before} />
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    →
                  </span>
                  <MediaThumb url={row.after} />
                </span>
              ) : (
                <>
                  <span className="text-muted line-through">
                    {row.before === "" ? "—" : row.before}
                  </span>{" "}
                  <span aria-hidden="true" className="text-muted">
                    →
                  </span>{" "}
                  <span className="font-medium">
                    {row.after === "" ? "—" : row.after}
                  </span>
                </>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * Human-readable view of a change_request payload in the moderation queue.
 * Labels reuse the tenant cabinet vocabulary. Store and product edits show
 * only the fields that changed, as before → after; the other kinds show the
 * proposed record itself.
 */
export default function RequestPayload({
  request,
  t,
  lang,
}: {
  request: AdminRequest;
  t: Dictionary;
  lang: Lang;
}) {
  const p = request.payload;
  const rows: { label: string; value: string; media?: boolean }[] = [];

  const fieldLabel: Record<StoreFieldKey, string> = {
    name_uz: t.cabinet.fNameUz,
    name_ru: t.cabinet.fNameRu,
    description_uz: t.cabinet.fDescUz,
    description_ru: t.cabinet.fDescRu,
    phone: t.cabinet.fPhone,
    telegram_url: t.cabinet.fTelegram,
    hours: t.cabinet.fHours,
    photo_url: t.admin.fPhoto,
  };
  const productLabel: Record<ProductFieldKey, string> = {
    name_uz: t.cabinet.fNameUz,
    name_ru: t.cabinet.fNameRu,
    price: t.cabinet.fPrice,
    is_available: t.cabinet.fAvailable,
    image_url: t.admin.fPhoto,
  };

  if (request.kind === "store_update") {
    const changes = storeFieldChanges(p, request.storeFields);
    if (changes.length === 0) {
      return (
        <p className="mt-3 text-sm text-muted">{t.admin.modNoChanges}</p>
      );
    }
    return (
      <DiffBlock
        title={t.admin.modChangedTitle}
        rows={changes.map((change) => ({
          label: fieldLabel[change.key],
          before: change.before,
          after: change.after,
          media: change.key === "photo_url",
        }))}
      />
    );
  }

  if (request.kind === "product_update" && request.product) {
    const product = request.product;
    // Name the product being edited — the moderator must know WHICH one.
    const productName =
      (lang === "ru" ? product.name_ru : product.name_uz) || product.name_uz;
    const productLine = (
      <p className="mt-3 text-sm">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {t.admin.modProduct}:
        </span>{" "}
        <span className="font-medium">{productName || "—"}</span>
      </p>
    );
    const changes = productFieldChanges(p, {
      name_uz: product.name_uz,
      name_ru: product.name_ru,
      price: product.price,
      is_available: product.is_available,
      image_url: product.image_url,
    });
    if (changes.length === 0) {
      return (
        <div>
          {productLine}
          <p className="mt-2 text-sm text-muted">{t.admin.modNoChanges}</p>
        </div>
      );
    }
    const display = (key: ProductFieldKey, value: string) =>
      key === "is_available"
        ? value === "true"
          ? t.admin.active
          : t.admin.inactive
        : value;
    return (
      <div>
        {productLine}
        <DiffBlock
          title={t.admin.modChangedTitle}
          rows={changes.map((change) => ({
            label: productLabel[change.key],
            before: display(change.key, change.before),
            after: display(change.key, change.after),
            media: change.key === "image_url",
          }))}
        />
      </div>
    );
  }

  if (request.kind === "product_add") {
    rows.push(
      { label: t.cabinet.fNameUz, value: text(p, "name_uz") },
      { label: t.cabinet.fNameRu, value: text(p, "name_ru") },
      { label: t.cabinet.fPrice, value: text(p, "price") },
      { label: t.admin.fPhoto, value: text(p, "image_url"), media: true },
    );
  } else if (request.kind === "product_update") {
    // The product row is gone — show the proposed values only.
    rows.push(
      { label: t.cabinet.fNameUz, value: text(p, "name_uz") },
      { label: t.cabinet.fNameRu, value: text(p, "name_ru") },
      { label: t.cabinet.fPrice, value: text(p, "price") },
      {
        label: t.cabinet.fAvailable,
        value: p.is_available === true ? t.admin.active : t.admin.inactive,
      },
      { label: t.admin.fPhoto, value: text(p, "image_url"), media: true },
    );
  } else if (request.kind === "promo_create") {
    rows.push(
      { label: t.cabinet.fTitleUz, value: text(p, "title_uz") },
      { label: t.cabinet.fTitleRu, value: text(p, "title_ru") },
      { label: t.cabinet.fDescUz, value: text(p, "description_uz") || "—" },
      { label: t.cabinet.fDescRu, value: text(p, "description_ru") || "—" },
      {
        label: t.cabinet.fStartsAt,
        value: formatDate(text(p, "starts_at"), lang),
      },
      {
        label: t.cabinet.fEndsAt,
        value: formatDate(text(p, "ends_at"), lang),
      },
      { label: t.admin.fPhoto, value: text(p, "image_url"), media: true },
    );
  }

  return (
    <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline gap-2">
          <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {row.label}
          </dt>
          <dd className="min-w-0 break-words font-medium">
            {row.media ? <MediaThumb url={row.value} /> : row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
