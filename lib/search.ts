import { translitCyrillic } from "./translit";

/**
 * Normalize free text for search: lower-case, Cyrillic → Latin, unify curly
 * apostrophes, keep only [a-z0-9' ] and collapse spaces.
 * Because `%` and `_` are stripped, the result is safe inside an ILIKE pattern.
 */
export function normalizeSearch(input: string): string {
  return translitCyrillic(input)
    .replace(/[’‘ʻʼ`´]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Split a query into ILIKE tokens: "Nur  moda!" → ["nur", "moda"]. */
export function searchTokens(input: string): string[] {
  const normalized = normalizeSearch(input);
  return normalized === "" ? [] : normalized.split(" ");
}

/**
 * Canonical value for `stores.search_text` (lower-case Latin name + description).
 * The demo seed built it with lower(), so both variants only contain [a-z0-9' ].
 */
export function buildSearchText(
  ...parts: (string | null | undefined)[]
): string {
  return normalizeSearch(parts.filter(Boolean).join(" "));
}
