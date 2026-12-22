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
    } else {
      before = current[key];
      after = text(payload[key]);
    }
    if (after !== before) changes.push({ key, before, after });
  }
  return changes;
}
