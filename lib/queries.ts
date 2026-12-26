import type { Lang } from "@/lib/i18n";
import type { FeatureKind, MapFeatureInput, MapZoneInput } from "@/lib/map";
import type {
  MapSearchIndex,
  MapSearchProduct,
  MapSearchStore,
} from "@/lib/map-search";
import { isPromoActive } from "@/lib/promos";
import { searchTokens } from "@/lib/search";
import { createClient } from "@/lib/supabase/server";

/*
 * Public read queries (Server Components only).
 * The anon key + RLS already hide inactive stores/products/promos and expired
 * promos; the explicit filters below state the business rule in code as well.
 */

export type CategoryOption = { id: number; slug: string; name: string };

export type PromoCard = {
  id: number;
  storeId: number;
  title: string;
  description: string;
  endsAt: string;
  storeSlug: string;
  storeName: string;
  imageUrl: string;
};

export function pick(lang: Lang, uz: string | null, ru: string | null): string {
  return (lang === "ru" ? ru : uz) ?? uz ?? ru ?? "";
}

/** Categories for the home page chips and the catalog filter. */
export async function getCategories(lang: Lang): Promise<CategoryOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name_uz, name_ru")
    .order("sort_order");
  if (error) throw new Error(`getCategories: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id as number,
    slug: row.slug as string,
    name: pick(lang, row.name_uz, row.name_ru),
  }));
}

export type HomeCategory = {
  id: number;
  slug: string;
  name: string;
  /** Active stores in this category (home cards, Stage 6.8). */
  count: number;
};

/**
 * Categories with the number of active stores in each (docs/DESIGN_6.8.md §4).
 * Two small queries (9 categories, ~30 store rows) and the count is done here —
 * no nested aggregate filter needed.
 */
export async function getHomeCategories(lang: Lang): Promise<HomeCategory[]> {
  const supabase = await createClient();
  const [categoriesRes, storesRes] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug, name_uz, name_ru")
      .order("sort_order"),
    supabase.from("stores").select("category_id").eq("is_active", true),
  ]);
  if (categoriesRes.error) {
    throw new Error(`getHomeCategories: ${categoriesRes.error.message}`);
  }
  if (storesRes.error) {
    throw new Error(`getHomeCategories: ${storesRes.error.message}`);
  }

  const counts = new Map<number, number>();
  for (const row of storesRes.data ?? []) {
    const categoryId = row.category_id as number | null;
    if (categoryId === null) continue;
    counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
  }

  return (categoriesRes.data ?? []).map((row) => ({
    id: row.id as number,
    slug: row.slug as string,
    name: pick(lang, row.name_uz, row.name_ru),
    count: counts.get(row.id as number) ?? 0,
  }));
}

/**
 * Promos that are running right now: is_active AND starts_at <= now <= ends_at.
 * `limit` caps the list (the home page shows the 6 nearest ones; `/aksiyalar`
 * passes nothing and lists them all).
 */
export async function getActivePromos(
  lang: Lang,
  limit?: number,
): Promise<PromoCard[]> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  let query = supabase
    .from("promos")
    .select(
      "id, is_active, starts_at, ends_at, title_uz, title_ru, description_uz, description_ru, image_url, stores(id, slug, name_uz, name_ru)",
    )
    .eq("is_active", true)
    .lte("starts_at", nowIso)
    .gte("ends_at", nowIso)
    .order("ends_at", { ascending: true });
  if (limit !== undefined) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw new Error(`getActivePromos: ${error.message}`);

  return (data ?? []).flatMap((row) => {
    // PostgREST returns a many-to-one join as an object; without generated
    // types supabase-js infers an array — normalise both shapes.
    const rawStore = row.stores;
    const store = Array.isArray(rawStore) ? rawStore[0] : rawStore;
    if (!store) return [];
    const active = isPromoActive({
      isActive: row.is_active as boolean,
      startsAt: row.starts_at as string,
      endsAt: row.ends_at as string,
    });
    if (!active) return [];
    return [
      {
        id: row.id as number,
        storeId: store.id as number,
        title: pick(lang, row.title_uz, row.title_ru),
        description: pick(lang, row.description_uz, row.description_ru),
        endsAt: row.ends_at as string,
        storeSlug: store.slug as string,
        storeName: pick(lang, store.name_uz, store.name_ru),
        imageUrl: (row.image_url as string | null) ?? "",
      },
    ];
  });
}

export async function getStoresCount(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("stores")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error(`getStoresCount: ${error.message}`);
  return count ?? 0;
}

export type FloorOption = { id: number; number: number; name: string };

export type CatalogFilters = { q: string; category: string; floor: string };

export type StoreListItem = {
  id: number;
  slug: string;
  name: string;
  description: string;
  hours: string;
  categoryName: string;
  categorySlug: string;
  floorNumber: number;
  /** Store cover: seed path `/images/stores/<slug>.jpg` or a Storage URL; "" → gradient cover. */
  photoUrl: string;
};

export type StoreProduct = {
  id: number;
  name: string;
  price: number;
  currency: string;
  isAvailable: boolean;
  imageUrl: string;
};

export type StorePromo = {
  id: number;
  title: string;
  description: string;
  endsAt: string;
};

export type StoreDetail = {
  id: number;
  slug: string;
  name: string;
  description: string;
  photoUrl: string;
  hours: string;
  phone: string;
  telegramUrl: string;
  categoryName: string;
  categorySlug: string;
  floorNumber: number;
  zoneCode: string;
  products: StoreProduct[];
  promos: StorePromo[];
};

/** PostgREST returns a many-to-one join as an object; untyped supabase-js may infer an array. */
function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

/** Floors for the catalog filter (ordered 1–4). */
export async function getFloors(lang: Lang): Promise<FloorOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("floors")
    .select("id, number, name_uz, name_ru")
    .order("number");
  if (error) throw new Error(`getFloors: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id as number,
    number: row.number as number,
    name: pick(lang, row.name_uz, row.name_ru),
  }));
}

/**
 * Catalog search (ARCHITECTURE §4.1): every normalized query token must be in
 * `stores.search_text` (ILIKE), optionally narrowed by category and floor.
 */
export async function getCatalogStores(
  lang: Lang,
  filters: CatalogFilters,
): Promise<StoreListItem[]> {
  const supabase = await createClient();
  const tokens = searchTokens(filters.q);

  // Resolve slug / floor number to ids first: index-friendly, no embedded filters.
  let categoryId: number | null = null;
  if (filters.category !== "") {
    const { data, error } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", filters.category)
      .maybeSingle();
    if (error) throw new Error(`catalog category: ${error.message}`);
    categoryId = data ? (data.id as number) : -1; // unknown slug → empty result
  }

  let floorId: number | null = null;
  const floorNumber = Number.parseInt(filters.floor, 10);
  if (Number.isInteger(floorNumber)) {
    const { data, error } = await supabase
      .from("floors")
      .select("id")
      .eq("number", floorNumber)
      .maybeSingle();
    if (error) throw new Error(`catalog floor: ${error.message}`);
    floorId = data ? (data.id as number) : -1;
  }

  let query = supabase
    .from("stores")
    .select(
      "id, slug, name_uz, name_ru, description_uz, description_ru, hours, photo_url, category:categories(slug, name_uz, name_ru), floor:floors(number)",
    )
    .eq("is_active", true)
    .order("name_uz");

  if (categoryId !== null) query = query.eq("category_id", categoryId);
  if (floorId !== null) query = query.eq("floor_id", floorId);
  for (const token of tokens) query = query.ilike("search_text", `%${token}%`);

  const { data, error } = await query;
  if (error) throw new Error(`getCatalogStores: ${error.message}`);

  return (data ?? []).map((row) => {
    const category = first(row.category);
    const floor = first(row.floor);
    return {
      id: row.id as number,
      slug: row.slug as string,
      name: pick(lang, row.name_uz, row.name_ru),
      description: pick(lang, row.description_uz, row.description_ru),
      hours: (row.hours as string) ?? "",
      categoryName: category ? pick(lang, category.name_uz, category.name_ru) : "",
      categorySlug: category ? (category.slug as string) : "",
      floorNumber: floor ? (floor.number as number) : 0,
      photoUrl: (row.photo_url as string) ?? "",
    };
  });
}

/**
 * Map search index (Stage 6.7): every active store plus its product names.
 * The dataset is small (30 stores / ~120 products), so the page hands this
 * index to the map and the pure `matchMapStores` helper ranks it live in the
 * browser as the shopper types (docs/DESIGN_6.7.md §1, §9).
 */
export async function getMapSearchIndex(lang: Lang): Promise<MapSearchIndex> {
  const supabase = await createClient();
  const [storesRes, productsRes] = await Promise.all([
    supabase
      .from("stores")
      .select(
        "id, slug, name_uz, name_ru, category:categories(slug, name_uz, name_ru), floor:floors(number), zone:zones(code)",
      )
      .eq("is_active", true)
      .order("name_uz"),
    supabase.from("products").select("store_id, name_uz, name_ru"),
  ]);
  if (storesRes.error) {
    throw new Error(`getMapSearchIndex: ${storesRes.error.message}`);
  }
  if (productsRes.error) {
    throw new Error(`getMapSearchIndex: ${productsRes.error.message}`);
  }

  const rows = storesRes.data ?? [];
  const stores: MapSearchStore[] = rows.map((row) => {
    const categoryRow = first(row.category);
    const floor = first(row.floor);
    const zone = first(row.zone);
    return {
      slug: row.slug as string,
      name: pick(lang, row.name_uz, row.name_ru),
      names: [row.name_uz, row.name_ru].filter(
        (value): value is string => typeof value === "string" && value !== "",
      ),
      categorySlug: categoryRow ? (categoryRow.slug as string) : "",
      categoryName: categoryRow
        ? pick(lang, categoryRow.name_uz, categoryRow.name_ru)
        : "",
      floorNumber: floor ? (floor.number as number) : 0,
      zoneCode: zone ? (zone.code as string) : "",
    };
  });

  const slugById = new Map(
    rows.map((row) => [row.id as number, row.slug as string]),
  );
  const products: MapSearchProduct[] = (productsRes.data ?? [])
    .map((product) => ({
      storeSlug: slugById.get(product.store_id as number) ?? "",
      names: [product.name_uz, product.name_ru].filter(
        (value): value is string => typeof value === "string" && value !== "",
      ),
    }))
    .filter((product) => product.storeSlug !== "");

  return { stores, products };
}

/** One store card: store + category/floor/zone, its products and active promos. */
export async function getStoreBySlug(
  lang: Lang,
  slug: string,
): Promise<StoreDetail | null> {
  const supabase = await createClient();
  const { data: storeRow, error } = await supabase
    .from("stores")
    .select(
      "id, slug, name_uz, name_ru, description_uz, description_ru, hours, phone, telegram_url, photo_url, category:categories(slug, name_uz, name_ru), floor:floors(number), zone:zones(code)",
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`getStoreBySlug: ${error.message}`);
  if (!storeRow) return null;

  const nowIso = new Date().toISOString();
  const [productsRes, promosRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name_uz, name_ru, price, currency, is_available, image_url")
      .eq("store_id", storeRow.id)
      .order("name_uz"),
    supabase
      .from("promos")
      .select(
        "id, is_active, starts_at, ends_at, title_uz, title_ru, description_uz, description_ru",
      )
      .eq("store_id", storeRow.id)
      .eq("is_active", true)
      .lte("starts_at", nowIso)
      .gte("ends_at", nowIso)
      .order("ends_at", { ascending: true }),
  ]);
  if (productsRes.error) throw new Error(`store products: ${productsRes.error.message}`);
  if (promosRes.error) throw new Error(`store promos: ${promosRes.error.message}`);

  const category = first(storeRow.category);
  const floor = first(storeRow.floor);
  const zone = first(storeRow.zone);

  return {
    id: storeRow.id as number,
    slug: storeRow.slug as string,
    name: pick(lang, storeRow.name_uz, storeRow.name_ru),
    description: pick(lang, storeRow.description_uz, storeRow.description_ru),
    hours: (storeRow.hours as string) ?? "",
    photoUrl: (storeRow.photo_url as string) ?? "",
    phone: (storeRow.phone as string) ?? "",
    telegramUrl: (storeRow.telegram_url as string) ?? "",
    categoryName: category ? pick(lang, category.name_uz, category.name_ru) : "",
    categorySlug: category ? (category.slug as string) : "",
    floorNumber: floor ? (floor.number as number) : 0,
    zoneCode: zone ? (zone.code as string) : "",
    products: (productsRes.data ?? []).map((product) => ({
      id: product.id as number,
      name: pick(lang, product.name_uz, product.name_ru),
      price: Number(product.price),
      currency: (product.currency as string) ?? "UZS",
      isAvailable: Boolean(product.is_available),
      imageUrl: (product.image_url as string | null) ?? "",
    })),
    promos: (promosRes.data ?? [])
      .filter((promo) =>
        isPromoActive({
          isActive: promo.is_active as boolean,
          startsAt: promo.starts_at as string,
          endsAt: promo.ends_at as string,
        }),
      )
      .map((promo) => ({
        id: promo.id as number,
        title: pick(lang, promo.title_uz, promo.title_ru),
        description: pick(lang, promo.description_uz, promo.description_ru),
        endsAt: promo.ends_at as string,
      })),
  };
}

export type TenantStore = {
  id: number;
  slug: string;
  name: string;
  isActive: boolean;
};

/**
 * Stores linked to a tenant in `store_tenants`. RLS (`store_tenants_select_own`)
 * returns only the caller's links, so a tenant cannot read another tenant's
 * store links even if a wrong user id were passed.
 */
export async function getTenantStores(
  lang: Lang,
  userId: string,
): Promise<TenantStore[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("store_tenants")
    .select("store:stores(id, slug, name_uz, name_ru, is_active)")
    .eq("user_id", userId);
  if (error) throw new Error(`getTenantStores: ${error.message}`);

  return (data ?? []).flatMap((row) => {
    const store = first(row.store);
    if (!store) return [];
    return [
      {
        id: store.id as number,
        slug: store.slug as string,
        name: pick(lang, store.name_uz as string, store.name_ru as string),
        isActive: Boolean(store.is_active),
      },
    ];
  });
}

/**
 * Zones of one floor with their active store (for the SVG map). One request:
 * the floor row embeds its zones (Stage 6.9 perf — the old floor-id lookup
 * added a Supabase round-trip and ~0.4 s of TTFB on /xarita).
 */
export async function getFloorZones(
  lang: Lang,
  floorNumber: number,
): Promise<MapZoneInput[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("floors")
    .select(
      "zones(code, polygon, stores(slug, name_uz, name_ru, is_active, photo_url, category:categories(slug, name_uz, name_ru)))",
    )
    .eq("number", floorNumber)
    .maybeSingle();
  if (error) throw new Error(`map zones: ${error.message}`);
  if (!data) return [];

  const rows = [...(data.zones ?? [])].sort((a, b) =>
    String(a.code).localeCompare(String(b.code)),
  );

  return rows.map((row) => {
    const rawStore = row.stores;
    const storeRow = Array.isArray(rawStore) ? rawStore[0] : rawStore;
    const category = storeRow ? first(storeRow.category) : null;
    const store =
      storeRow && storeRow.is_active !== false
        ? {
            slug: storeRow.slug as string,
            name: pick(lang, storeRow.name_uz, storeRow.name_ru),
            photoUrl: (storeRow.photo_url as string | null) ?? "",
            categorySlug: category ? (category.slug as string) : "",
            categoryName: category
              ? pick(lang, category.name_uz as string, category.name_ru as string)
              : "",
          }
        : null;
    return {
      code: row.code as string,
      polygon: row.polygon as string,
      store,
    };
  });
}

/**
 * Floor number of an active store by slug (Stage 6.5: `?store=slug` without a
 * `floor` param opens the store's own floor). Unknown/inactive → null.
 */
export async function getStoreFloor(slug: string): Promise<number | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select("floor:floors(number)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`store floor: ${error.message}`);
  const floor = data ? first(data.floor) : null;
  return floor ? (floor.number as number) : null;
}

/**
 * Non-store objects of one floor plan (Stage 6.4: `floor_features`). One
 * request via the floor embed (Stage 6.9 perf, same as `getFloorZones`).
 */
export async function getFloorFeatures(
  lang: Lang,
  floorNumber: number,
): Promise<MapFeatureInput[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("floors")
    .select("floor_features(kind, label_uz, label_ru, polygon, sort_order, id)")
    .eq("number", floorNumber)
    .maybeSingle();
  if (error) throw new Error(`map features: ${error.message}`);
  if (!data) return [];

  const rows = [...(data.floor_features ?? [])].sort(
    (a, b) =>
      Number(a.sort_order) - Number(b.sort_order) || Number(a.id) - Number(b.id),
  );

  return rows.map((row) => ({
    kind: row.kind as FeatureKind,
    label: pick(lang, row.label_uz as string | null, row.label_ru as string | null),
    polygon: row.polygon as string,
  }));
}
