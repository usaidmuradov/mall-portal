/** Home page helpers (Stage 6.8): popular search chips and the daily store rotation. */

/**
 * Shopper words that the catalog search (`stores.search_text`) actually finds
 * (docs/DESIGN_6.8.md §2.5) — each links to `/dokonlar?q=<word>`.
 */
export const POPULAR_QUERIES = [
  "krossovka",
  "poyabzal",
  "kiyim",
  "sumka",
  "sport",
  "atir",
];

/** FNV-1a hash of a short string (the date key) → 32-bit seed. */
function seedFromText(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Small deterministic PRNG (mulberry32). */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Home page stores (developer choice 1A): a deterministic daily shuffle — the
 * same `dateKey` always returns the same stores in the same order, the next
 * day rotates. Fisher–Yates on a copy; never mutates the input.
 */
export function pickDailyStores<T>(
  stores: T[],
  dateKey: string,
  count: number,
): T[] {
  if (count <= 0 || stores.length === 0) return [];
  const shuffled = [...stores];
  const random = mulberry32(seedFromText(dateKey));
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}
