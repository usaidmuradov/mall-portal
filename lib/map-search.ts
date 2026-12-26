import { normalizeSearch, searchTokens } from "./search";

/** Stage 6.7: map search — store names, products and keyword→category. */

export type MapSearchStore = {
  slug: string;
  /** Localized display name. */
  name: string;
  /** Raw names (uz + ru) used for matching. */
  names: string[];
  categorySlug: string;
  categoryName: string;
  floorNumber: number;
  zoneCode: string;
};

export type MapSearchProduct = { storeSlug: string; names: string[] };

/**
 * Everything `matchMapStores` needs, without the query (Stage 6.7, live
 * search): the page loads it once with `getMapSearchIndex` and the client
 * ranks it in the browser on every keystroke — no request per keystroke.
 */
export type MapSearchIndex = {
  stores: MapSearchStore[];
  products: MapSearchProduct[];
};

export type MapSearchMatch = "name" | "product" | "category";

export type MapSearchResult = MapSearchStore & { match: MapSearchMatch };

/**
 * Shopper keywords that are not store names (docs/DESIGN_6.7.md §3):
 * «tufli» → shoe stores, «atir» → cosmetics, etc. Keys are normalized
 * (`normalizeSearch`) so Cyrillic input works too.
 */
export const KEYWORD_CATEGORIES: Record<string, string[]> = {
  tufli: ["poyabzal"],
  krossovka: ["poyabzal"],
  botinka: ["poyabzal"],
  sandal: ["poyabzal"],
  poyabzal: ["poyabzal"],
  kiyim: ["ayollar-kiyimi", "erkaklar-kiyimi", "bolalar-kiyimi"],
  "ko'ylak": ["ayollar-kiyimi"],
  kurtka: ["ayollar-kiyimi", "erkaklar-kiyimi"],
  atir: ["kosmetika"],
  parfum: ["kosmetika"],
  kosmetika: ["kosmetika"],
  krem: ["kosmetika"],
  sumka: ["aksessuarlar"],
  soat: ["aksessuarlar"],
  aksessuar: ["aksessuarlar"],
  sport: ["sport"],
  kofe: ["kafe-oziq-ovqat"],
  kafe: ["kafe-oziq-ovqat"],
  choy: ["kafe-oziq-ovqat"],
};

/** Category slugs referenced by the keyword dictionary for this query. */
export function keywordCategories(query: string): string[] {
  const hits = new Set<string>();
  for (const token of searchTokens(query)) {
    for (const slug of KEYWORD_CATEGORIES[token] ?? []) hits.add(slug);
  }
  return [...hits];
}

function hasAllTokens(haystack: string, tokens: string[]): boolean {
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Stores that match a map query (docs/DESIGN_6.7.md §3). Pure function — the
 * query layer collects the rows and this ranks them:
 *   1. name match (all tokens in name_uz + name_ru),
 *   2. product match (all tokens in any product name of the store),
 *   3. keyword → category match (KEYWORD_CATEGORIES).
 * An optional `category` filter narrows every group; an empty query with a
 * category lists that category's stores. Each store appears once.
 */
export function matchMapStores(
  input: MapSearchIndex & { query: string; category: string },
): MapSearchResult[] {
  const tokens = searchTokens(input.query);
  const keywordCats = new Set(keywordCategories(input.query));
  const category = input.category.trim();

  const productNames = new Map<string, string[]>();
  for (const product of input.products) {
    const list = productNames.get(product.storeSlug) ?? [];
    list.push(...product.names);
    productNames.set(product.storeSlug, list);
  }

  const groups: Record<MapSearchMatch, MapSearchResult[]> = {
    name: [],
    product: [],
    category: [],
  };

  for (const store of input.stores) {
    if (category !== "" && store.categorySlug !== category) continue;

    let match: MapSearchMatch | null = null;
    if (tokens.length > 0) {
      const nameText = normalizeSearch(store.names.join(" "));
      if (hasAllTokens(nameText, tokens)) {
        match = "name";
      } else {
        const productText = normalizeSearch(
          (productNames.get(store.slug) ?? []).join(" "),
        );
        if (productText !== "" && hasAllTokens(productText, tokens)) {
          match = "product";
        } else if (keywordCats.has(store.categorySlug)) {
          match = "category";
        }
      }
    } else if (category !== "") {
      match = "category";
    }

    if (match) groups[match].push({ ...store, match });
  }

  return [...groups.name, ...groups.product, ...groups.category];
}
