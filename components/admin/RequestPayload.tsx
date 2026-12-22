import type { AdminRequest } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";
import type { Dictionary, Lang } from "@/lib/i18n";

function text(payload: Record<string, unknown>, key: string): string {
  const value = payload[key];
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

/**
 * Human-readable view of a change_request payload in the moderation queue.
 * Labels reuse the tenant cabinet vocabulary (the same fields the tenant
 * filled in), so a moderator sees exactly what was proposed.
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
  const rows: { label: string; value: string }[] = [];

  if (request.kind === "store_update") {
    rows.push(
      { label: t.cabinet.fNameUz, value: text(p, "name_uz") },
      { label: t.cabinet.fNameRu, value: text(p, "name_ru") },
      { label: t.cabinet.fDescUz, value: text(p, "description_uz") || "—" },
      { label: t.cabinet.fDescRu, value: text(p, "description_ru") || "—" },
      { label: t.cabinet.fPhone, value: text(p, "phone") || "—" },
      { label: t.cabinet.fTelegram, value: text(p, "telegram_url") || "—" },
      { label: t.cabinet.fHours, value: text(p, "hours") || "—" },
    );
  } else if (request.kind === "product_add") {
    rows.push(
      { label: t.cabinet.fNameUz, value: text(p, "name_uz") },
      { label: t.cabinet.fNameRu, value: text(p, "name_ru") },
      { label: t.cabinet.fPrice, value: text(p, "price") },
    );
  } else if (request.kind === "product_update") {
    if (request.product) {
      const currentName =
        lang === "ru" ? request.product.name_ru : request.product.name_uz;
      rows.push({
        label: t.admin.modCurrent,
        value: `${currentName} · ${request.product.price}`,
      });
    }
    rows.push(
      { label: t.cabinet.fNameUz, value: text(p, "name_uz") },
      { label: t.cabinet.fNameRu, value: text(p, "name_ru") },
      { label: t.cabinet.fPrice, value: text(p, "price") },
      {
        label: t.cabinet.fAvailable,
        value: p.is_available === true ? t.admin.active : t.admin.inactive,
      },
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
    );
  }

  return (
    <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline gap-2">
          <dt className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {row.label}
          </dt>
          <dd className="min-w-0 break-words font-medium">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
