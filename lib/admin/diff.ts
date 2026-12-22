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
