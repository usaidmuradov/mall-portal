/**
 * Diff for moderation (Stage 4.2 follow-up): a `store_update` proposal only
 * makes sense next to the current store values — the moderator must see which
 * fields actually changed (before → after), not just the proposed values.
 */
export const STORE_FIELD_KEYS = [
  "name_uz",
  "name_ru",
  "description_uz",
  "description_ru",
  "phone",
  "telegram_url",
  "hours",
  "photo_url",
] as const;

export type StoreFieldKey = (typeof STORE_FIELD_KEYS)[number];

export type FieldChange = { key: StoreFieldKey; before: string; after: string };

function text(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "";
}

/** Fields whose proposed value differs from the current store row. */
export function storeFieldChanges(
  payload: Record<string, unknown>,
  current: Record<string, string>,
): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const key of STORE_FIELD_KEYS) {
    const after = text(payload[key]);
    // An empty image URL in the payload means "no new image" (Stage 6.3) —
    // it must not show up as a change to «—».
    if (key === "photo_url" && after === "") continue;
    const before = current[key] ?? "";
    if (after !== before) changes.push({ key, before, after });
  }
  return changes;
}

export const PRODUCT_FIELD_KEYS = [
  "name_uz",
  "name_ru",
  "price",
  "is_available",
  "image_url",
] as const;

export type ProductFieldKey = (typeof PRODUCT_FIELD_KEYS)[number];

export type ProductFieldChange = {
  key: ProductFieldKey;
  before: string;
  after: string;
};

export type ProductCurrent = {
  name_uz: string;
  name_ru: string;
  price: number;
  is_available: boolean;
  image_url?: string;
};

/** Fields whose proposed value differs from the current product row. */
export function productFieldChanges(
  payload: Record<string, unknown>,
  current: ProductCurrent,
): ProductFieldChange[] {
  const changes: ProductFieldChange[] = [];
  for (const key of PRODUCT_FIELD_KEYS) {
    let before: string;
    let after: string;
    if (key === "is_available") {
      before = String(current.is_available);
      after = String(payload.is_available === true);
    } else if (key === "price") {
      before = String(current.price);
      after = text(payload.price);
    } else if (key === "image_url") {
      after = text(payload.image_url);
      if (after === "") continue; // no new image proposed
      before = current.image_url ?? "";
    } else {
      before = current[key];
      after = text(payload[key]);
    }
    if (after !== before) changes.push({ key, before, after });
  }
  return changes;
}
