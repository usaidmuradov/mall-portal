"use server";

import { redirect } from "next/navigation";

import { logAudit } from "@/lib/admin/audit";
import {
  categorySchema,
  floorSchema,
  inviteErrorCode,
  moderationRejectSchema,
  promoSchema,
  requestIdSchema,
  storeSchema,
  userInviteSchema,
  userRoleSchema,
  userStoresSchema,
  zoneSchema,
} from "@/lib/admin/validation";
import { requireAdmin, requireSuperadmin } from "@/lib/auth/session";
import { conflictingStoreIds } from "@/lib/admin/users";
import { buildSearchText } from "@/lib/search";
import { requestOrigin } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  productAddSchema,
  productUpdateSchema,
  promoCreateSchema,
  storeFieldsSchema,
} from "@/lib/tenant/validation";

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
  // One store belongs to one tenant (review fix 2026-12-23): check BEFORE the
  // old links are deleted, so a rejected save changes nothing.
  const { data: links, error: linksError } = await supabase
    .from("store_tenants")
    .select("store_id, user_id");
  if (linksError) redirect("/admin/foydalanuvchilar?xato=save");
  const taken = conflictingStoreIds(
    storeIds,
    (links ?? []) as { store_id: number; user_id: string }[],
    userId,
  );
  if (taken.length > 0) redirect("/admin/foydalanuvchilar?xato=store_taken");

  const removed = await supabase
    .from("store_tenants")
    .delete()
    .eq("user_id", userId);
  if (removed.error) redirect("/admin/foydalanuvchilar?xato=save");
  if (storeIds.length > 0) {
    const inserted = await supabase
      .from("store_tenants")
      .insert(storeIds.map((storeId) => ({ store_id: storeId, user_id: userId })));
    if (inserted.error) {
      // The unique(store_id) migration maps to the same message as the check above.
      const code = inserted.error.message.includes("store_tenants_store_id_key")
        ? "store_taken"
        : "save";
      redirect(`/admin/foydalanuvchilar?xato=${code}`);
    }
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

/**
 * Superadmin invites a new account by email (ARCHITECTURE §4.4,
 * OPEN_QUESTIONS #23): Supabase Auth sends an invite link, the invitee sets
 * their own password on /parol and lands in the cabinet (or the admin panel).
 * The Auth Admin API needs the service-role key, so the call runs here after
 * the role check; `handle_new_user` already created the profile as tenant.
 */
export async function inviteUserAction(formData: FormData): Promise<void> {
  const actor = await requireSuperadmin();
  const parsed = userInviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/foydalanuvchilar?xato=input");
  const { email, full_name: fullName, role } = parsed.data;

  const origin = await requestOrigin();
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
    redirectTo: origin ? `${origin}/parol` : undefined,
  });
  if (error || !data?.user) {
    redirect(
      `/admin/foydalanuvchilar?xato=${inviteErrorCode(error?.code, error?.message ?? "")}`,
    );
  }

  // The trigger creates every profile as tenant; promote when another role was picked.
  if (role !== "tenant") {
    const { error: roleError } = await admin
      .from("profiles")
      .update({ role })
      .eq("id", data.user.id);
    if (roleError) redirect("/admin/foydalanuvchilar?xato=invite");
  }

  await logAudit({
    actorId: actor.id,
    action: "user.invite",
    entity: "profile",
    entityId: data.user.id,
    details: { email, role },
  });
  redirect(
    `/admin/foydalanuvchilar?ok=invited&email=${encodeURIComponent(email)}`,
  );
}

/* --------------------------- moderation (Stage 4.2) --------------------------- */

/**
 * Approve a pending tenant proposal: the stored payload is user-supplied
 * JSON, so it is validated AGAIN with the tenant schemas before it is applied
 * to the base tables; then the request is marked approved (reviewed_by/at)
 * and an audit row is written. Any failure leaves the request pending.
 */
export async function approveRequestAction(formData: FormData): Promise<void> {
  const actor = await requireAdmin();
  const parsed = requestIdSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/moderatsiya?xato=input");
  const requestId = parsed.data.request_id;

  const supabase = await createClient();
  const { data: request, error: loadError } = await supabase
    .from("change_requests")
    .select("id, store_id, kind, status, payload")
    .eq("id", requestId)
    .maybeSingle();
  if (loadError || !request) redirect("/admin/moderatsiya?xato=input");
  if (request.status !== "pending") {
    redirect("/admin/moderatsiya?xato=not_pending");
  }

  const storeId = request.store_id as number;
  const kind = request.kind as string;
  const payload = (request.payload as Record<string, unknown> | null) ?? {};
  let applyError: "payload" | "apply" | null = null;

  if (kind === "store_update") {
    const d = storeFieldsSchema.safeParse(payload);
    if (!d.success) {
      applyError = "payload";
    } else {
      const { error } = await supabase
        .from("stores")
        .update({
          name_uz: d.data.name_uz,
          name_ru: d.data.name_ru,
          description_uz: nullable(d.data.description_uz),
          description_ru: nullable(d.data.description_ru),
          phone: nullable(d.data.phone),
          telegram_url: nullable(d.data.telegram_url),
          hours: nullable(d.data.hours),
          search_text: buildSearchText(
            d.data.name_uz,
            d.data.name_ru,
            d.data.description_uz,
            d.data.description_ru,
          ),
        })
        .eq("id", storeId);
      if (error) applyError = "apply";
    }
  } else if (kind === "product_add") {
    const d = productAddSchema.safeParse(payload);
    if (!d.success) {
      applyError = "payload";
    } else {
      const { error } = await supabase.from("products").insert({
        store_id: storeId,
        name_uz: d.data.name_uz,
        name_ru: d.data.name_ru,
        price: d.data.price,
      });
      if (error) applyError = "apply";
    }
  } else if (kind === "product_update") {
    const d = productUpdateSchema.safeParse(payload);
    if (!d.success) {
      applyError = "payload";
    } else {
      const { data: product } = await supabase
        .from("products")
        .select("id")
        .eq("id", d.data.product_id)
        .eq("store_id", storeId)
        .maybeSingle();
      if (!product) {
        applyError = "payload";
      } else {
        const { error } = await supabase
          .from("products")
          .update({
            name_uz: d.data.name_uz,
            name_ru: d.data.name_ru,
            price: d.data.price,
            is_available: d.data.is_available,
          })
          .eq("id", d.data.product_id);
        if (error) applyError = "apply";
      }
    }
  } else if (kind === "promo_create") {
    const d = promoCreateSchema.safeParse(payload);
    if (!d.success) {
      applyError = "payload";
    } else {
      const { error } = await supabase.from("promos").insert({
        store_id: storeId,
        title_uz: d.data.title_uz,
        title_ru: d.data.title_ru,
        description_uz: nullable(d.data.description_uz),
        description_ru: nullable(d.data.description_ru),
        starts_at: d.data.starts_at,
        ends_at: d.data.ends_at,
        is_active: true,
      });
      if (error) applyError = "apply";
    }
  } else {
    applyError = "payload";
  }

  if (applyError) redirect(`/admin/moderatsiya?xato=${applyError}`);

  const { error: markError } = await supabase
    .from("change_requests")
    .update({
      status: "approved",
      reviewed_by: actor.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", requestId);
  if (markError) redirect("/admin/moderatsiya?xato=apply");

  await logAudit({
    actorId: actor.id,
    action: "request.approve",
    entity: "change_request",
    entityId: requestId,
    details: { kind, store_id: storeId },
  });
  redirect("/admin/moderatsiya?ok=approved");
}

/** Reject a pending proposal with a mandatory reason (`review_note`). */
export async function rejectRequestAction(formData: FormData): Promise<void> {
  const actor = await requireAdmin();
  const parsed = moderationRejectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/moderatsiya?xato=input");
  const { request_id: requestId, review_note: reviewNote } = parsed.data;

  const supabase = await createClient();
  const { data: request } = await supabase
    .from("change_requests")
    .select("id, kind, status")
    .eq("id", requestId)
    .maybeSingle();
  if (!request) redirect("/admin/moderatsiya?xato=input");
  if (request.status !== "pending") {
    redirect("/admin/moderatsiya?xato=not_pending");
  }

  const { error } = await supabase
    .from("change_requests")
    .update({
      status: "rejected",
      review_note: reviewNote,
      reviewed_by: actor.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", requestId);
  if (error) redirect("/admin/moderatsiya?xato=apply");

  await logAudit({
    actorId: actor.id,
    action: "request.reject",
    entity: "change_request",
    entityId: requestId,
    details: { kind: request.kind as string },
  });
  redirect("/admin/moderatsiya?ok=rejected");
}
