import type { AnalyticsEventRow } from "@/lib/admin/analytics";
import type { Lang } from "@/lib/i18n";
import { pick } from "@/lib/queries";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/*
 * Admin read queries (Server Components under /admin). They run with the
 * signed-in admin's session, so RLS (`*_admin_all`, `is_admin()`) decides
 * what is visible — no service key here.
 */

function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export type AdminStoreListItem = {
  id: number;
  slug: string;
  name: string;
  categoryName: string;
  floorNumber: number;
  isActive: boolean;
};

export async function getAdminStores(
  lang: Lang,
): Promise<AdminStoreListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select(
      "id, slug, name_uz, name_ru, is_active, category:categories(name_uz, name_ru), floor:floors(number)",
    )
    .order("id");
  if (error) throw new Error(`getAdminStores: ${error.message}`);

  return (data ?? []).map((row) => {
    const category = first(row.category);
    const floor = first(row.floor);
    return {
      id: row.id as number,
      slug: row.slug as string,
      name: pick(lang, row.name_uz as string, row.name_ru as string),
      categoryName: category
        ? pick(lang, category.name_uz as string, category.name_ru as string)
        : "",
      floorNumber: floor ? (floor.number as number) : 0,
      isActive: Boolean(row.is_active),
    };
  });
}

export type AdminStore = {
  id: number;
  slug: string;
  name_uz: string;
  name_ru: string;
  category_id: number;
  floor_id: number;
  zone_id: number | null;
  description_uz: string;
  description_ru: string;
  phone: string;
  telegram_url: string;
  hours: string;
  photo_url: string;
  is_active: boolean;
};

export async function getAdminStore(id: number): Promise<AdminStore | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stores")
    .select(
      "id, slug, name_uz, name_ru, category_id, floor_id, zone_id, description_uz, description_ru, phone, telegram_url, hours, photo_url, is_active",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`getAdminStore: ${error.message}`);
  if (!data) return null;

  return {
    id: data.id as number,
    slug: data.slug as string,
    name_uz: data.name_uz as string,
    name_ru: data.name_ru as string,
    category_id: data.category_id as number,
    floor_id: data.floor_id as number,
    zone_id: (data.zone_id as number | null) ?? null,
    description_uz: (data.description_uz as string | null) ?? "",
    description_ru: (data.description_ru as string | null) ?? "",
    phone: (data.phone as string | null) ?? "",
    telegram_url: (data.telegram_url as string | null) ?? "",
    hours: (data.hours as string | null) ?? "",
    photo_url: (data.photo_url as string | null) ?? "",
    is_active: Boolean(data.is_active),
  };
}

export type AdminProduct = {
  id: number;
  name_uz: string;
  name_ru: string;
  price: number;
  is_available: boolean;
  image_url: string;
};

/** Products of one store for the admin image section (Stage 6.2). */
export async function getAdminStoreProducts(
  storeId: number,
): Promise<AdminProduct[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, name_uz, name_ru, price, is_available, image_url")
    .eq("store_id", storeId)
    .order("name_uz");
  if (error) throw new Error(`getAdminStoreProducts: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id as number,
    name_uz: row.name_uz as string,
    name_ru: row.name_ru as string,
    price: Number(row.price),
    is_available: Boolean(row.is_available),
    image_url: (row.image_url as string | null) ?? "",
  }));
}

export type AdminCategory = {
  id: number;
  slug: string;
  name_uz: string;
  name_ru: string;
  sort_order: number;
};

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name_uz, name_ru, sort_order")
    .order("sort_order")
    .order("id");
  if (error) throw new Error(`getAdminCategories: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id as number,
    slug: row.slug as string,
    name_uz: row.name_uz as string,
    name_ru: row.name_ru as string,
    sort_order: row.sort_order as number,
  }));
}

export type AdminFloor = {
  id: number;
  number: number;
  name_uz: string;
  name_ru: string;
};

export async function getAdminFloors(): Promise<AdminFloor[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("floors")
    .select("id, number, name_uz, name_ru")
    .order("number");
  if (error) throw new Error(`getAdminFloors: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id as number,
    number: row.number as number,
    name_uz: row.name_uz as string,
    name_ru: row.name_ru as string,
  }));
}

export type AdminZone = {
  id: number;
  floor_id: number;
  code: string;
  label: string;
  polygon: string;
  floorNumber: number;
  storeSlug: string | null;
};

function mapZone(row: {
  id: unknown;
  floor_id: unknown;
  code: unknown;
  label: unknown;
  polygon: unknown;
  floor?: unknown;
  store?: unknown;
}): AdminZone {
  const floor = first(row.floor as { number?: number } | null);
  const store = first(row.store as { slug?: string } | null);
  return {
    id: row.id as number,
    floor_id: row.floor_id as number,
    code: row.code as string,
    label: (row.label as string | null) ?? "",
    polygon: row.polygon as string,
    floorNumber: floor?.number ?? 0,
    storeSlug: store?.slug ?? null,
  };
}

export async function getAdminZones(): Promise<AdminZone[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("zones")
    .select(
      "id, floor_id, code, label, polygon, floor:floors(number), store:stores(slug)",
    )
    .order("code");
  if (error) throw new Error(`getAdminZones: ${error.message}`);
  return (data ?? []).map(mapZone);
}

export async function getAdminZone(id: number): Promise<AdminZone | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("zones")
    .select(
      "id, floor_id, code, label, polygon, floor:floors(number), store:stores(slug)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`getAdminZone: ${error.message}`);
  return data ? mapZone(data) : null;
}

export type PromoStatus = "off" | "pending" | "live" | "expired";

export type AdminPromo = {
  id: number;
  store_id: number;
  title_uz: string;
  title_ru: string;
  description_uz: string;
  description_ru: string;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  image_url: string;
  status: PromoStatus;
  storeSlug: string;
  storeName: string;
};

function promoStatus(
  isActive: boolean,
  startsAt: string,
  endsAt: string,
): PromoStatus {
  if (!isActive) return "off";
  const now = Date.now();
  if (new Date(startsAt).getTime() > now) return "pending";
  if (new Date(endsAt).getTime() < now) return "expired";
  return "live";
}

function mapPromo(lang: Lang, row: Record<string, unknown>): AdminPromo {
  const store = first(
    row.store as { slug?: string; name_uz?: string; name_ru?: string } | null,
  );
  const isActive = Boolean(row.is_active);
  const startsAt = row.starts_at as string;
  const endsAt = row.ends_at as string;
  return {
    id: row.id as number,
    store_id: row.store_id as number,
    title_uz: row.title_uz as string,
    title_ru: row.title_ru as string,
    description_uz: (row.description_uz as string | null) ?? "",
    description_ru: (row.description_ru as string | null) ?? "",
    starts_at: startsAt,
    ends_at: endsAt,
    is_active: isActive,
    image_url: (row.image_url as string | null) ?? "",
    status: promoStatus(isActive, startsAt, endsAt),
    storeSlug: store?.slug ?? "",
    storeName: store
      ? pick(lang, store.name_uz ?? "", store.name_ru ?? "")
      : "",
  };
}

export async function getAdminPromos(lang: Lang): Promise<AdminPromo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("promos")
    .select(
      "id, store_id, title_uz, title_ru, description_uz, description_ru, starts_at, ends_at, image_url, is_active, store:stores(slug, name_uz, name_ru)",
    )
    .order("ends_at", { ascending: false });
  if (error) throw new Error(`getAdminPromos: ${error.message}`);
  return (data ?? []).map((row) => mapPromo(lang, row));
}

export async function getAdminPromo(
  lang: Lang,
  id: number,
): Promise<AdminPromo | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("promos")
    .select(
      "id, store_id, title_uz, title_ru, description_uz, description_ru, starts_at, ends_at, image_url, is_active, store:stores(slug, name_uz, name_ru)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`getAdminPromo: ${error.message}`);
  return data ? mapPromo(lang, data) : null;
}

/* -------------------------- analytics (Stage 4.4) -------------------------- */

/**
 * Raw `events` rows since `sinceIso` (newest first, capped at 2000). Read with
 * the admin's session — RLS `events_admin_read` allows admins only.
 */
export async function getAnalyticsEvents(
  sinceIso: string,
): Promise<AnalyticsEventRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("events")
    .select("type, store_id, payload, created_at")
    .gte("created_at", sinceIso)
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) throw new Error(`getAnalyticsEvents: ${error.message}`);
  return (data ?? []).map((row) => ({
    type: row.type as string,
    store_id: (row.store_id as number | null) ?? null,
    payload: (row.payload as Record<string, unknown> | null) ?? null,
    created_at: row.created_at as string,
  }));
}

/* ------------------------- moderation (Stage 4.2) ------------------------- */

export type ModerationKind =
  | "store_update"
  | "product_add"
  | "product_update"
  | "promo_create";
export type ModerationStatus = "pending" | "approved" | "rejected";

export type AdminRequest = {
  id: number;
  kind: ModerationKind;
  status: ModerationStatus;
  payload: Record<string, unknown>;
  reviewNote: string;
  createdAt: string;
  reviewedAt: string;
  storeId: number;
  storeName: string;
  storeSlug: string;
  submitterName: string;
  /** Current product row for a `product_update` (before the proposal). */
  product: {
    id: number;
    name_uz: string;
    name_ru: string;
    price: number;
    is_available: boolean;
    image_url: string;
  } | null;
  /** Current store card fields — the «before» side of a `store_update` diff. */
  storeFields: Record<string, string>;
};

function mapRequest(lang: Lang, row: Record<string, unknown>): AdminRequest {
  const store = first(
    row.store as {
      slug?: string;
      name_uz?: string;
      name_ru?: string;
      description_uz?: string | null;
      description_ru?: string | null;
      phone?: string | null;
      telegram_url?: string | null;
      hours?: string | null;
      photo_url?: string | null;
    } | null,
  );
  const submitter = first(row.submitter as { full_name?: string | null } | null);
  return {
    id: row.id as number,
    kind: row.kind as ModerationKind,
    status: row.status as ModerationStatus,
    payload: (row.payload as Record<string, unknown> | null) ?? {},
    reviewNote: (row.review_note as string | null) ?? "",
    createdAt: row.created_at as string,
    reviewedAt: (row.reviewed_at as string | null) ?? "",
    storeId: row.store_id as number,
    storeName: store ? pick(lang, store.name_uz ?? "", store.name_ru ?? "") : "",
    storeSlug: store?.slug ?? "",
    submitterName: submitter?.full_name ?? "",
    product: null,
    storeFields: {
      name_uz: store?.name_uz ?? "",
      name_ru: store?.name_ru ?? "",
      description_uz: store?.description_uz ?? "",
      description_ru: store?.description_ru ?? "",
      phone: store?.phone ?? "",
      telegram_url: store?.telegram_url ?? "",
      hours: store?.hours ?? "",
      photo_url: store?.photo_url ?? "",
    },
  };
}

/**
 * Moderation queue: pending requests plus the recent review history.
 * Admins read every row through RLS (`change_requests_admin_all`).
 */
export async function getAdminRequests(
  lang: Lang,
): Promise<{ pending: AdminRequest[]; history: AdminRequest[] }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("change_requests")
    .select(
      "id, kind, status, payload, review_note, created_at, reviewed_at, store_id, store:stores(slug, name_uz, name_ru, description_uz, description_ru, phone, telegram_url, hours, photo_url), submitter:profiles!submitted_by(full_name)",
    )
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`getAdminRequests: ${error.message}`);

  const all = (data ?? []).map((row) => mapRequest(lang, row));
  const pending = all.filter((request) => request.status === "pending");
  const history = all
    .filter((request) => request.status !== "pending")
    .slice(0, 20);

  const productIds = pending
    .filter((request) => request.kind === "product_update")
    .map((request) => Number(request.payload.product_id))
    .filter((id) => Number.isInteger(id) && id > 0);
  if (productIds.length > 0) {
    const { data: products } = await supabase
      .from("products")
      .select("id, name_uz, name_ru, price, is_available, image_url")
      .in("id", productIds);
    const byId = new Map(
      (products ?? []).map((product) => [
        product.id as number,
        {
          id: product.id as number,
          name_uz: product.name_uz as string,
          name_ru: product.name_ru as string,
          price: Number(product.price),
          is_available: Boolean(product.is_available),
          image_url: (product.image_url as string | null) ?? "",
        },
      ]),
    );
    for (const request of pending) {
      if (request.kind === "product_update") {
        request.product =
          byId.get(Number(request.payload.product_id)) ?? null;
      }
    }
  }

  return { pending, history };
}

export async function getPendingRequestsCount(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("change_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");
  if (error) throw new Error(`getPendingRequestsCount: ${error.message}`);
  return count ?? 0;
}

/* ---------------------------- users (Stage 3.4) ---------------------------- */

export type AdminUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  /** Invited by email but the invite link has not been opened yet. */
  invited: boolean;
  /** `invited_at` from Supabase Auth ("" for accounts never invited). */
  invitedAt: string;
  /** Invitation accepted (email confirmed after the invite). */
  accepted: boolean;
  createdAt: string;
  storeIds: number[];
};

/**
 * All users with email (the Auth admin API — `profiles` has no email column)
 * and their store links. Used only by the superadmin-only users page.
 */
export async function getAdminUsers(): Promise<AdminUser[]> {
  const supabase = await createClient();
  const [profilesRes, linksRes, authUsers] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, role, full_name, created_at")
      .order("created_at"),
    supabase.from("store_tenants").select("user_id, store_id"),
    createAdminClient().auth.admin.listUsers({ page: 1, perPage: 200 }),
  ]);
  if (profilesRes.error) {
    throw new Error(`getAdminUsers: ${profilesRes.error.message}`);
  }
  if (linksRes.error) {
    throw new Error(`getAdminUsers links: ${linksRes.error.message}`);
  }

  const authById = new Map<
    string,
    { email: string; invitedAt: string; pending: boolean; accepted: boolean }
  >(
    (authUsers.data?.users ?? []).map((authUser) => {
      const invitedAt = authUser.invited_at ?? "";
      const confirmed = Boolean(authUser.email_confirmed_at);
      return [
        authUser.id,
        {
          email: authUser.email ?? "",
          invitedAt,
          pending: invitedAt !== "" && !confirmed,
          accepted: invitedAt !== "" && confirmed,
        },
      ];
    }),
  );
  const linksByUser = new Map<string, number[]>();
  for (const row of linksRes.data ?? []) {
    const userId = row.user_id as string;
    const list = linksByUser.get(userId) ?? [];
    list.push(row.store_id as number);
    linksByUser.set(userId, list);
  }

  return (profilesRes.data ?? []).map((profile) => {
    const auth = authById.get(profile.id as string);
    return {
      id: profile.id as string,
      email: auth?.email ?? "",
      fullName: (profile.full_name as string | null) ?? "",
      role: profile.role as string,
      invited: auth?.pending ?? false,
      invitedAt: auth?.invitedAt ?? "",
      accepted: auth?.accepted ?? false,
      createdAt: profile.created_at as string,
      storeIds: linksByUser.get(profile.id as string) ?? [],
    };
  });
}
