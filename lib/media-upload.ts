import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { isAllowedImageFile, MEDIA_BUCKET, mediaPath } from "@/lib/media";

export type UploadImageResult =
  | { ok: true; url: string }
  | { ok: false; error: "file" | "upload" };

/**
 * Upload one image into the public `media` bucket with the signed-in user's
 * session — the Storage RLS policies decide what is allowed (admins: any path;
 * tenants: only stores/<own store_id>/ and products/<own store_id>/).
 * The file type/size is re-checked here even though the bucket has limits.
 */
export async function uploadImage(
  supabase: SupabaseClient,
  kind: "stores" | "products" | "promos",
  storeId: number,
  file: File,
): Promise<UploadImageResult> {
  if (!isAllowedImageFile(file)) return { ok: false, error: "file" };
  const path = mediaPath(kind, storeId, file.type, crypto.randomUUID());
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { ok: false, error: "upload" };
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
