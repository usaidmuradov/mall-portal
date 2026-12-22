"use server";

import { redirect } from "next/navigation";

import { requireTenant } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import {
  productAddSchema,
  productUpdateSchema,
  promoCreateSchema,
  storeFieldsSchema,
} from "./validation";

/*
 * Tenant cabinet Server Actions (Stage 4.1). A tenant never writes the base
 * tables — every action only inserts a `pending` row into `change_requests`
 * (RLS `change_requests_insert_own` enforces: own store link, submitted_by =
 * auth.uid(), status pending). A moderator applies it in Stage 4.2.
 */

async function ownsStore(userId: string, storeId: number): Promise<boolean> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("store_tenants")
    .select("store_id")
    .eq("store_id", storeId)
    .eq("user_id", userId)
    .maybeSingle();
  return !error && Boolean(data);
}

/** Redirect target: back to the sub-page the form was on (hidden form_page). */
function backPath(storeId: number, formData: FormData): string {
  const base = `/kabinet/dokonlar/${storeId}`;
  const page = formData.get("form_page");
  if (page === "products") return `${base}/mahsulotlar`;
  if (page === "promos") return `${base}/aksiyalar`;
  return base;
}

/** Shared tail: validate ownership, insert the pending request, redirect. */
async function submitRequest(
  userId: string,
  storeId: number,
  back: string,
  kind: "store_update" | "product_add" | "product_update" | "promo_create",
  payload: Record<string, unknown>,
): Promise<never> {
  if (!(await ownsStore(userId, storeId))) redirect("/kabinet");
  const supabase = await createClient();
  const { error } = await supabase.from("change_requests").insert({
    store_id: storeId,
    submitted_by: userId,
    kind,
    payload,
  });
  if (error) redirect(`${back}?xato=save`);
  redirect(`${back}?yuborildi=1`);
}

export async function submitStoreFieldsAction(formData: FormData): Promise<void> {
  const user = await requireTenant();
  const storeId = Number(formData.get("store_id"));
  if (!Number.isInteger(storeId) || storeId <= 0) redirect("/kabinet");
  const back = backPath(storeId, formData);
  const parsed = storeFieldsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`${back}?xato=input`);
  await submitRequest(user.id, storeId, back, "store_update", parsed.data);
}

export async function submitProductAddAction(formData: FormData): Promise<void> {
  const user = await requireTenant();
  const storeId = Number(formData.get("store_id"));
  if (!Number.isInteger(storeId) || storeId <= 0) redirect("/kabinet");
  const back = backPath(storeId, formData);
  const parsed = productAddSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`${back}?xato=input`);
  await submitRequest(user.id, storeId, back, "product_add", parsed.data);
}

export async function submitProductUpdateAction(formData: FormData): Promise<void> {
  const user = await requireTenant();
  const storeId = Number(formData.get("store_id"));
  if (!Number.isInteger(storeId) || storeId <= 0) redirect("/kabinet");
  const back = backPath(storeId, formData);
  const parsed = productUpdateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`${back}?xato=input`);

  // The product must belong to the tenant's own store.
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("id")
    .eq("id", parsed.data.product_id)
    .eq("store_id", storeId)
    .maybeSingle();
  if (!product) redirect(`${back}?xato=input`);

  await submitRequest(user.id, storeId, back, "product_update", parsed.data);
}

export async function submitPromoCreateAction(formData: FormData): Promise<void> {
  const user = await requireTenant();
  const storeId = Number(formData.get("store_id"));
  if (!Number.isInteger(storeId) || storeId <= 0) redirect("/kabinet");
  const back = backPath(storeId, formData);
  const parsed = promoCreateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect(`${back}?xato=input`);
  await submitRequest(user.id, storeId, back, "promo_create", parsed.data);
}
