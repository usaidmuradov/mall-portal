import type { Lang } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

/*
 * Public read queries (Server Components only).
 * The anon key + RLS already hide inactive stores/products/promos and expired
 * promos; the explicit filters below state the business rule in code as well.
 */

export type CategoryOption = { id: number; slug: string; name: string };

export type PromoCard = {
  id: number;
  title: string;
  description: string;
  endsAt: string;
  storeSlug: string;
  storeName: string;
};

function pick(lang: Lang, uz: string | null, ru: string | null): string {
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

/** Promos that are running right now: is_active AND starts_at <= now <= ends_at. */
export async function getActivePromos(lang: Lang): Promise<PromoCard[]> {
  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  const { data, error } = await supabase
    .from("promos")
    .select(
      "id, title_uz, title_ru, description_uz, description_ru, ends_at, stores(slug, name_uz, name_ru)",
    )
    .eq("is_active", true)
    .lte("starts_at", nowIso)
    .gte("ends_at", nowIso)
    .order("ends_at", { ascending: true });
  if (error) throw new Error(`getActivePromos: ${error.message}`);

  return (data ?? []).flatMap((row) => {
    // PostgREST returns a many-to-one join as an object; without generated
    // types supabase-js infers an array — normalise both shapes.
    const rawStore = row.stores;
    const store = Array.isArray(rawStore) ? rawStore[0] : rawStore;
    if (!store) return [];
    return [
      {
        id: row.id as number,
        title: pick(lang, row.title_uz, row.title_ru),
        description: pick(lang, row.description_uz, row.description_ru),
        endsAt: row.ends_at as string,
        storeSlug: store.slug as string,
        storeName: pick(lang, store.name_uz, store.name_ru),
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
