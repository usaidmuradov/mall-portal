/**
 * Media helpers for Stage 6 (pure functions → unit-tested in tests/media.test.ts).
 * Limits mirror the `media` Storage bucket (migration 20261224000002):
 * 2 MB, jpeg/png/webp.
 */
export const MEDIA_BUCKET = "media";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number];

const EXTENSIONS: Record<ImageMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function isAllowedImageFile(file: { type: string; size: number }): boolean {
  return (
    (IMAGE_MIME_TYPES as readonly string[]).includes(file.type) &&
    file.size > 0 &&
    file.size <= MAX_IMAGE_BYTES
  );
}

/**
 * Storage path for an uploaded image:
 * `stores/<storeId>/<fileId>.<ext>` or `products/<storeId>/<fileId>.<ext>`.
 * The store id segment is what the Storage RLS policy checks against
 * `store_tenants`, so keep the layout in sync with that policy.
 */
export function mediaPath(
  kind: "stores" | "products" | "promos",
  storeId: number,
  mime: string,
  fileId: string,
): string {
  const ext = EXTENSIONS[mime as ImageMimeType] ?? "jpg";
  const safeId = fileId.replace(/[^a-zA-Z0-9_-]/g, "");
  return `${kind}/${storeId}/${safeId}.${ext}`;
}

/**
 * Only our own media URLs are accepted:
 *  - seed files under `/images/...` (public/images in this repo), or
 *  - files in this project's public `media` bucket.
 * External hosts are rejected so a tenant cannot point the site elsewhere.
 */
export function isAllowedMediaUrl(value: string, supabaseUrl: string): boolean {
  if (value.startsWith("/images/")) {
    return /^\/images\/[a-z0-9/_.-]+$/i.test(value) && !value.includes("..");
  }
  const prefix = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${MEDIA_BUCKET}/`;
  return value.startsWith(prefix) && value.length > prefix.length && !value.includes("..");
}
