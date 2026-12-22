"use server";

import { redirect } from "next/navigation";

import { logAudit } from "@/lib/admin/audit";
import {
  categorySchema,
  floorSchema,
  promoSchema,
  storeSchema,
  userRoleSchema,
  userStoresSchema,
  zoneSchema,
} from "@/lib/admin/validation";
import { requireAdmin, requireSuperadmin } from "@/lib/auth/session";
import { buildSearchText } from "@/lib/search";
import { createClient } from "@/lib/supabase/server";

/*
 * Admin CRUD Server Actions (Stage 3.3).
 * Every action re-checks the admin role (`requireAdmin`), validates the form
 * with zod, writes with the signed-in admin's session (RLS `*_admin_all`) and
 * records an `audit_log` row (service-role insert — no INSERT policy exists).
 * Errors are reported by redirecting back to the form with `?xato=<code>`.
 */

function mapDbError(message: string): string {
  if (
    message.includes("stores_slug_key") ||
    message.includes("categories_slug_key")
  ) {
    return "slug_taken";
  }
  if (message.includes("stores_zone_id_key")) return "zone_taken";
  if (message.includes("foreign key")) return "in_use";
  return "save";
}

function nullable(value: string): string | null {
  return value === "" ? null : value;
}

/* -------------------------------- stores -------------------------------- */

export async function saveStoreAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const raw = Object.fromEntries(formData);
  const id = Number(raw.id ?? 0);
  const back = id > 0 ? `/admin/dokonlar/${id}` : "/admin/dokonlar/yangi";
  const parsed = storeSchema.safeParse(raw);
  if (!parsed.success) redirect(`${back}?xato=input`);
  const d = parsed.data;

  const payload = {
    slug: d.slug,
    name_uz: d.name_uz,
    name_ru: d.name_ru,
    category_id: d.category_id,
    floor_id: d.floor_id,
    zone_id: d.zone_id,
    description_uz: nullable(d.description_uz),
    description_ru: nullable(d.description_ru),
    phone: nullable(d.phone),
    telegram_url: nullable(d.telegram_url),
    hours: nullable(d.hours),
    is_active: d.is_active,
    search_text: buildSearchText(
      d.name_uz,
      d.name_ru,
      d.description_uz,
      d.description_ru,
    ),
  };

  const supabase = await createClient();
  // A zone belongs to one floor: the store's floor must match its zone's floor
  // (the form links the two dropdowns; this is the server-side guard).
  if (d.zone_id !== null) {
    const { data: zone } = await supabase
      .from("zones")
      .select("floor_id")
      .eq("id", d.zone_id)
      .maybeSingle();
    if (!zone || (zone.floor_id as number) !== d.floor_id) {
      redirect(`${back}?xato=zone_floor`);
    }
  }
  if (id > 0) {
    const { error } = await supabase
      .from("stores")
      .update(payload)
      .eq("id", id);
    if (error) redirect(`${back}?xato=${mapDbError(error.message)}`);
    await logAudit({
      actorId: user.id,
      action: "store.update",
      entity: "store",
      entityId: id,
      details: { slug: d.slug },
    });
    redirect("/admin/dokonlar");
  }

  const { data, error } = await supabase
    .from("stores")
    .insert(payload)
    .select("id")
    .single();
  if (error) redirect(`${back}?xato=${mapDbError(error.message)}`);
  await logAudit({
    actorId: user.id,
    action: "store.create",
    entity: "store",
    entityId: (data as { id: number }).id,
    details: { slug: d.slug },
  });
  redirect("/admin/dokonlar");
}

export async function deleteStoreAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) redirect("/admin/dokonlar");
  const supabase = await createClient();
  const { data: before } = await supabase
    .from("stores")
    .select("slug")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("stores").delete().eq("id", id);
  if (error) redirect(`/admin/dokonlar/${id}?xato=delete`);
  await logAudit({
    actorId: user.id,
    action: "store.delete",
    entity: "store",
    entityId: id,
    details: { slug: before?.slug ?? "" },
  });
  redirect("/admin/dokonlar");
}

/* ------------------------------ categories ------------------------------ */

export async function saveCategoryAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const raw = Object.fromEntries(formData);
  const id = Number(raw.id ?? 0);
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) redirect("/admin/kategoriyalar?xato=input");
  const d = parsed.data;
  const supabase = await createClient();

  if (id > 0) {
    const { error } = await supabase
      .from("categories")
      .update(d)
      .eq("id", id);
    if (error) {
      redirect(`/admin/kategoriyalar?xato=${mapDbError(error.message)}`);
    }
    await logAudit({
      actorId: user.id,
      action: "category.update",
      entity: "category",
      entityId: id,
      details: { slug: d.slug },
    });
    redirect("/admin/kategoriyalar");
  }

  const { data, error } = await supabase
    .from("categories")
    .insert(d)
    .select("id")
    .single();
  if (error) {
    redirect(`/admin/kategoriyalar?xato=${mapDbError(error.message)}`);
  }
  await logAudit({
    actorId: user.id,
    action: "category.create",
    entity: "category",
    entityId: (data as { id: number }).id,
    details: { slug: d.slug },
  });
  redirect("/admin/kategoriyalar");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) redirect("/admin/kategoriyalar");
  const supabase = await createClient();
  const { data: before } = await supabase
    .from("categories")
    .select("slug")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    redirect(`/admin/kategoriyalar?xato=${mapDbError(error.message)}`);
  }
  await logAudit({
    actorId: user.id,
    action: "category.delete",
    entity: "category",
    entityId: id,
    details: { slug: before?.slug ?? "" },
  });
  redirect("/admin/kategoriyalar");
}

/* -------------------------------- promos -------------------------------- */

export async function savePromoAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const raw = Object.fromEntries(formData);
  const id = Number(raw.id ?? 0);
  const back = id > 0 ? `/admin/aksiyalar/${id}` : "/admin/aksiyalar/yangi";
  const parsed = promoSchema.safeParse(raw);
  if (!parsed.success) redirect(`${back}?xato=input`);
  const d = parsed.data;

  const payload = {
    store_id: d.store_id,
    title_uz: d.title_uz,
    title_ru: d.title_ru,
    description_uz: nullable(d.description_uz),
    description_ru: nullable(d.description_ru),
    starts_at: d.starts_at,
    ends_at: d.ends_at,
    is_active: d.is_active,
  };

  const supabase = await createClient();
  if (id > 0) {
    const { error } = await supabase
      .from("promos")
      .update(payload)
      .eq("id", id);
    if (error) redirect(`${back}?xato=${mapDbError(error.message)}`);
    await logAudit({
      actorId: user.id,
      action: "promo.update",
      entity: "promo",
      entityId: id,
      details: { title_uz: d.title_uz },
    });
    redirect("/admin/aksiyalar");
  }

  const { data, error } = await supabase
    .from("promos")
    .insert(payload)
    .select("id")
    .single();
  if (error) redirect(`${back}?xato=${mapDbError(error.message)}`);
  await logAudit({
    actorId: user.id,
    action: "promo.create",
    entity: "promo",
    entityId: (data as { id: number }).id,
    details: { title_uz: d.title_uz },
  });
  redirect("/admin/aksiyalar");
}

export async function deletePromoAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) redirect("/admin/aksiyalar");
  const supabase = await createClient();
  const { data: before } = await supabase
    .from("promos")
    .select("title_uz")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("promos").delete().eq("id", id);
  if (error) redirect(`/admin/aksiyalar/${id}?xato=delete`);
  await logAudit({
    actorId: user.id,
    action: "promo.delete",
    entity: "promo",
    entityId: id,
    details: { title_uz: before?.title_uz ?? "" },
  });
  redirect("/admin/aksiyalar");
}

/* ------------------------------ floors / zones ------------------------------ */

export async function saveFloorAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) redirect("/admin/qavatlar");
  const parsed = floorSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/qavatlar?xato=input");
  const supabase = await createClient();
  const { error } = await supabase
    .from("floors")
    .update(parsed.data)
    .eq("id", id);
  if (error) redirect(`/admin/qavatlar?xato=${mapDbError(error.message)}`);
  await logAudit({
    actorId: user.id,
    action: "floor.update",
    entity: "floor",
    entityId: id,
    details: { name_uz: parsed.data.name_uz },
  });
  redirect("/admin/qavatlar");
}

export async function saveZoneAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) redirect("/admin/qavatlar");
  const parsed = zoneSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`/admin/qavatlar/zona/${id}?xato=input`);
  const supabase = await createClient();
  const { data: before } = await supabase
    .from("zones")
    .select("code")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase
    .from("zones")
    .update({ label: nullable(parsed.data.label), polygon: parsed.data.polygon })
    .eq("id", id);
  if (error) {
    redirect(`/admin/qavatlar/zona/${id}?xato=${mapDbError(error.message)}`);
  }
  await logAudit({
    actorId: user.id,
    action: "zone.update",
    entity: "zone",
    entityId: id,
    details: { code: before?.code ?? "" },
  });
  redirect("/admin/qavatlar");
}

/* --------------------------- users (Stage 3.4) --------------------------- */

/** Superadmin changes another user's role (never their own — lockout guard). */
export async function updateUserRoleAction(formData: FormData): Promise<void> {
  const actor = await requireSuperadmin();
  const parsed = userRoleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/foydalanuvchilar?xato=input");
  const { user_id: userId, role } = parsed.data;
  if (userId === actor.id) redirect("/admin/foydalanuvchilar?xato=self");

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId);
  if (error) redirect("/admin/foydalanuvchilar?xato=save");

  await logAudit({
    actorId: actor.id,
    action: "user.role_update",
    entity: "profile",
    entityId: userId,
    details: { role },
  });
  redirect("/admin/foydalanuvchilar");
}

/** Superadmin replaces a tenant's store links (`store_tenants`). */
export async function updateUserStoresAction(formData: FormData): Promise<void> {
  const actor = await requireSuperadmin();
  const parsed = userStoresSchema.safeParse({
    user_id: formData.get("user_id"),
    store_ids: formData.getAll("store_ids"),
  });
  if (!parsed.success) redirect("/admin/foydalanuvchilar?xato=input");
  const { user_id: userId, store_ids: storeIds } = parsed.data;

  const supabase = await createClient();
  const removed = await supabase
    .from("store_tenants")
    .delete()
    .eq("user_id", userId);
  if (removed.error) redirect("/admin/foydalanuvchilar?xato=save");
  if (storeIds.length > 0) {
    const inserted = await supabase
      .from("store_tenants")
      .insert(storeIds.map((storeId) => ({ store_id: storeId, user_id: userId })));
    if (inserted.error) redirect("/admin/foydalanuvchilar?xato=save");
  }

  await logAudit({
    actorId: actor.id,
    action: "user.stores_update",
    entity: "profile",
    entityId: userId,
    details: { stores: storeIds },
  });
  redirect("/admin/foydalanuvchilar");
}
