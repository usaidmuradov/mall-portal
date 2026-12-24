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
import {
  MAX_IMPORT_BYTES,
  MAX_IMPORT_ROWS,
  PRODUCT_IMPORT_COLUMNS,
  PRODUCT_IMPORT_OPTIONAL_COLUMNS,
  readImportTable,
  STORE_IMPORT_COLUMNS,
  validateProductImport,
  validateStoreImport,
  type ImportIssue,
  type ImportState,
  type ImportTable,
} from "@/lib/admin/import";
import { format, getDictionary, type Dictionary } from "@/lib/i18n";
import { uploadImage } from "@/lib/media-upload";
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
    // Stage 6.2: cover image — upload to the media bucket (RLS: admin = any path)
    // or clear it when the remove checkbox is ticked. No file → photo untouched.
    const photoFile = formData.get("photo_file");
    const removePhoto = formData.get("photo_remove") === "on";
    const changes: Record<string, unknown> = { ...payload };
    if (photoFile instanceof File && photoFile.size > 0) {
      const uploaded = await uploadImage(supabase, "stores", id, photoFile);
      if (!uploaded.ok) redirect(`${back}?xato=photo`);
      changes.photo_url = uploaded.url;
    } else if (removePhoto) {
      changes.photo_url = null;
    }
    const { error } = await supabase
      .from("stores")
      .update(changes)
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

/**
 * Stage 6.2: upload or clear one product image (admin store page). The file
 * goes to `products/<store_id>/…` in the media bucket, the product row gets
 * the public URL; audit `product.image`.
 */
export async function saveProductImageAction(formData: FormData): Promise<void> {
  const user = await requireAdmin();
  const productId = Number(formData.get("id"));
  const storeId = Number(formData.get("store_id"));
  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(storeId) ||
    storeId <= 0
  ) {
    redirect("/admin/dokonlar");
  }
  const back = `/admin/dokonlar/${storeId}?ok=photo#products`;

  const file = formData.get("image_file");
  const remove = formData.get("image_remove") === "on";
  let imageUrl: string | null = null;
  if (file instanceof File && file.size > 0) {
    const supabase = await createClient();
    const uploaded = await uploadImage(supabase, "products", storeId, file);
    if (!uploaded.ok) redirect(`/admin/dokonlar/${storeId}?xato=photo#products`);
    imageUrl = uploaded.url;
  } else if (remove) {
    imageUrl = null;
  } else {
    redirect(back);
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ image_url: imageUrl })
    .eq("id", productId)
    .eq("store_id", storeId);
  if (error) redirect(`/admin/dokonlar/${storeId}?xato=save#products`);

  await logAudit({
    actorId: user.id,
    action: "product.image",
    entity: "product",
    entityId: productId,
    details: { store_id: storeId, image_url: imageUrl },
  });
  redirect(back);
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
    const imageFile = formData.get("image_file");
    const removeImage = formData.get("image_remove") === "on";
    const changes: Record<string, unknown> = { ...payload };
    if (imageFile instanceof File && imageFile.size > 0) {
      const uploaded = await uploadImage(supabase, "promos", d.store_id, imageFile);
      if (!uploaded.ok) redirect(`${back}?xato=photo`);
      changes.image_url = uploaded.url;
    } else if (removeImage) {
      changes.image_url = null;
    }
    const { error } = await supabase
      .from("promos")
      .update(changes)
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
          ...(d.data.photo_url !== "" ? { photo_url: d.data.photo_url } : {}),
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
        image_url: nullable(d.data.image_url),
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
            ...(d.data.image_url !== ""
              ? { image_url: d.data.image_url }
              : {}),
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
        image_url: nullable(d.data.image_url),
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

/* ----------------------------- CSV import (Stage 5.3) ----------------------------- */

function importIssueText(t: Dictionary, issue: ImportIssue): string {
  switch (issue.code) {
    case "invalid":
      return `${issue.field}: ${issue.detail}`;
    case "unknown_category":
      return format(t.admin.importErrCategory, { value: issue.value });
    case "unknown_floor":
      return format(t.admin.importErrFloor, { value: issue.value });
    case "unknown_store":
      return format(t.admin.importErrStore, { value: issue.value });
    case "duplicate":
      return format(t.admin.importErrDuplicate, { value: issue.value });
  }
}

function importError(
  message: string,
  issues: ImportState["issues"] = [],
): ImportState {
  return { status: "error", created: 0, updated: 0, message, issues };
}

/** Shared file checks for both imports: presence, size, header, row count. */
async function readUploadCsv(
  formData: FormData,
  columns: readonly string[],
  t: Dictionary,
  optional: readonly string[] = [],
): Promise<{ table: ImportTable } | { state: ImportState }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { state: importError(t.admin.importErrNoFile) };
  }
  if (file.size > MAX_IMPORT_BYTES) {
    return { state: importError(t.admin.importErrTooBig) };
  }
  let text: string;
  try {
    text = await file.text();
  } catch {
    return { state: importError(t.admin.importErrNoFile) };
  }
  const parsed = readImportTable(text, columns, optional);
  if (!parsed.ok) {
    if (parsed.error === "missing_columns") {
      return {
        state: importError(
          format(t.admin.importErrColumns, {
            columns: (parsed.missing ?? []).join(", "),
          }),
        ),
      };
    }
    return { state: importError(t.admin.importErrEmpty) };
  }
  if (parsed.table.rows.length === 0) {
    return { state: importError(t.admin.importErrNoRows) };
  }
  if (parsed.table.rows.length > MAX_IMPORT_ROWS) {
    return {
      state: importError(
        format(t.admin.importErrTooMany, { max: String(MAX_IMPORT_ROWS) }),
      ),
    };
  }
  return { table: parsed.table };
}

/**
 * CSV import of stores (PRD F10): upsert by slug; zone/category links stay
 * untouched on updates except category/floor which come from the file, while
 * the map zone (stores.zone_id) is never written here. All rows are validated
 * before anything is written; any bad row aborts the whole file.
 */
export async function importStoresAction(
  _prevState: ImportState,
  formData: FormData,
): Promise<ImportState> {
  const actor = await requireAdmin();
  const { t } = await getDictionary();
  const upload = await readUploadCsv(formData, STORE_IMPORT_COLUMNS, t);
  if ("state" in upload) return upload.state;

  const supabase = await createClient();
  const [categories, floors] = await Promise.all([
    supabase.from("categories").select("id, slug"),
    supabase.from("floors").select("id, number"),
  ]);
  const categoryId = new Map(
    (categories.data ?? []).map((row) => [
      String(row.slug).toLowerCase(),
      row.id as number,
    ]),
  );
  const floorId = new Map(
    (floors.data ?? []).map((row) => [row.number as number, row.id as number]),
  );
  const { rows, issues } = validateStoreImport(upload.table, {
    categoryId,
    floorId,
  });
  if (issues.length > 0) {
    return importError(
      t.admin.importNothing,
      issues.map((issue) => ({
        line: issue.line,
        message: importIssueText(t, issue),
      })),
    );
  }

  const { data: existing, error: existingError } = await supabase
    .from("stores")
    .select("id, slug");
  if (existingError) return importError(t.admin.importErrSave);
  const existingId = new Map(
    (existing ?? []).map((row) => [row.slug as string, row.id as number]),
  );

  let created = 0;
  let updated = 0;
  for (const row of rows) {
    const payload = {
      slug: row.slug,
      name_uz: row.name_uz,
      name_ru: row.name_ru,
      category_id: row.category_id,
      floor_id: row.floor_id,
      description_uz: nullable(row.description_uz),
      description_ru: nullable(row.description_ru),
      phone: nullable(row.phone),
      telegram_url: nullable(row.telegram_url),
      hours: nullable(row.hours),
      is_active: row.is_active,
      search_text: buildSearchText(
        row.name_uz,
        row.name_ru,
        row.description_uz,
        row.description_ru,
      ),
    };
    const id = existingId.get(row.slug);
    const { error } = id
      ? await supabase.from("stores").update(payload).eq("id", id)
      : await supabase.from("stores").insert(payload);
    if (error) {
      return {
        status: "error",
        created,
        updated,
        message: format(t.admin.importPartial, { item: row.slug }),
        issues: [],
      };
    }
    if (id) updated += 1;
    else created += 1;
  }

  await logAudit({
    actorId: actor.id,
    action: "store.import",
    entity: "store",
    entityId: "csv",
    details: { created, updated },
  });
  return { status: "ok", created, updated, message: "", issues: [] };
}

/**
 * CSV import of products (PRD F10, the "content" part): upsert by store slug
 * + name_uz (case-insensitive) — an existing product gets its ru name, price
 * and availability updated, otherwise it is inserted. Same all-or-nothing row
 * validation as the store import.
 */
export async function importProductsAction(
  _prevState: ImportState,
  formData: FormData,
): Promise<ImportState> {
  const actor = await requireAdmin();
  const { t } = await getDictionary();
  const upload = await readUploadCsv(
    formData,
    PRODUCT_IMPORT_COLUMNS,
    t,
    PRODUCT_IMPORT_OPTIONAL_COLUMNS,
  );
  if ("state" in upload) return upload.state;

  const supabase = await createClient();
  const { data: stores, error: storesError } = await supabase
    .from("stores")
    .select("id, slug");
  if (storesError) return importError(t.admin.importErrSave);
  const storeId = new Map(
    (stores ?? []).map((row) => [
      String(row.slug).toLowerCase(),
      row.id as number,
    ]),
  );
  const { rows, issues } = validateProductImport(
    upload.table,
    storeId,
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  );
  if (issues.length > 0) {
    return importError(
      t.admin.importNothing,
      issues.map((issue) => ({
        line: issue.line,
        message: importIssueText(t, issue),
      })),
    );
  }

  const storeIds = [...new Set(rows.map((row) => row.store_id))];
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, store_id, name_uz")
    .in("store_id", storeIds);
  if (productsError) return importError(t.admin.importErrSave);
  const existingId = new Map(
    (products ?? []).map((row) => [
      `${row.store_id}:${String(row.name_uz).toLowerCase()}`,
      row.id as number,
    ]),
  );

  let created = 0;
  let updated = 0;
  for (const row of rows) {
    const key = `${row.store_id}:${row.name_uz.toLowerCase()}`;
    const id = existingId.get(key);
    const { error } = id
      ? await supabase
          .from("products")
          .update({
            name_ru: row.name_ru,
            price: row.price,
            is_available: row.is_available,
            ...(row.image_url !== "" ? { image_url: row.image_url } : {}),
          })
          .eq("id", id)
      : await supabase.from("products").insert({
          store_id: row.store_id,
          name_uz: row.name_uz,
          name_ru: row.name_ru,
          price: row.price,
          is_available: row.is_available,
          image_url: nullable(row.image_url),
        });
    if (error) {
      return {
        status: "error",
        created,
        updated,
        message: format(t.admin.importPartial, { item: row.name_uz }),
        issues: [],
      };
    }
    if (id) updated += 1;
    else created += 1;
  }

  await logAudit({
    actorId: actor.id,
    action: "product.import",
    entity: "product",
    entityId: "csv",
    details: { created, updated },
  });
  return { status: "ok", created, updated, message: "", issues: [] };
}
