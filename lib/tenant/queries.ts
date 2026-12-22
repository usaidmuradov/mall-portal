import type { Lang } from "@/lib/i18n";
import { pick } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

/*
 * Tenant cabinet queries (Stage 4.1). Every call runs with the tenant's own
 * session: `store_tenants_select_own` + `change_requests_select_own` limit
 * the rows to their links and their proposals.
 */

export type TenantRequestKind =
  | "store_update"
  | "product_add"
  | "product_update"
  | "promo_create";

export type TenantRequest = {
  id: number;
  kind: TenantRequestKind;
  status: "pending" | "approved" | "rejected";
  payload: Record<string, unknown>;
  reviewNote: string;
  createdAt: string;
};

export type TenantProduct = {
  id: number;
  name: string;
  name_uz: string;
  name_ru: string;
  price: number;
  isAvailable: boolean;
};

export type TenantStoreForEdit = {
  id: number;
  slug: string;
  name: string;
  name_uz: string;
  name_ru: string;
  description_uz: string;
  description_ru: string;
  phone: string;
  telegram_url: string;
  hours: string;
  products: TenantProduct[];
  requests: TenantRequest[];
};

/** The tenant's store with raw fields, products and own proposals; null → not theirs. */
export async function getTenantStoreForEdit(
  lang: Lang,
  userId: string,
  storeId: number,
): Promise<TenantStoreForEdit | null> {
  const supabase = await createClient();

  const link = await supabase
    .from("store_tenants")
    .select("store_id")
    .eq("store_id", storeId)
    .eq("user_id", userId)
    .maybeSingle();
  if (link.error || !link.data) return null;

  const [storeRes, productsRes, requestsRes] = await Promise.all([
    supabase
      .from("stores")
      .select(
        "id, slug, name_uz, name_ru, description_uz, description_ru, phone, telegram_url, hours",
      )
      .eq("id", storeId)
      .maybeSingle(),
    supabase
      .from("products")
      .select("id, name_uz, name_ru, price, is_available")
      .eq("store_id", storeId)
      .order("name_uz"),
    supabase
      .from("change_requests")
      .select("id, kind, status, payload, review_note, created_at")
      .eq("store_id", storeId)
      .eq("submitted_by", userId)
      .order("created_at", { ascending: false })
      .limit(25),
  ]);
  if (storeRes.error) {
    throw new Error(`getTenantStoreForEdit: ${storeRes.error.message}`);
  }
  if (!storeRes.data) return null;
  if (productsRes.error) {
    throw new Error(`getTenantStoreForEdit products: ${productsRes.error.message}`);
  }
  if (requestsRes.error) {
    throw new Error(`getTenantStoreForEdit requests: ${requestsRes.error.message}`);
  }

  const store = storeRes.data;
  return {
    id: store.id as number,
    slug: store.slug as string,
    name: pick(lang, store.name_uz as string, store.name_ru as string),
    name_uz: (store.name_uz as string | null) ?? "",
    name_ru: (store.name_ru as string | null) ?? "",
    description_uz: (store.description_uz as string | null) ?? "",
    description_ru: (store.description_ru as string | null) ?? "",
    phone: (store.phone as string | null) ?? "",
    telegram_url: (store.telegram_url as string | null) ?? "",
    hours: (store.hours as string | null) ?? "",
    products: (productsRes.data ?? []).map((product) => ({
      id: product.id as number,
      name: pick(lang, product.name_uz as string, product.name_ru as string),
      name_uz: (product.name_uz as string | null) ?? "",
      name_ru: (product.name_ru as string | null) ?? "",
      price: Number(product.price),
      isAvailable: Boolean(product.is_available),
    })),
    requests: (requestsRes.data ?? []).map((request) => ({
      id: request.id as number,
      kind: request.kind as TenantRequestKind,
      status: request.status as TenantRequest["status"],
      payload: (request.payload as Record<string, unknown> | null) ?? {},
      reviewNote: (request.review_note as string | null) ?? "",
      createdAt: request.created_at as string,
    })),
  };
}
