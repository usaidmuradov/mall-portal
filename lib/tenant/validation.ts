import { z } from "zod";

import { isAllowedMediaUrl } from "@/lib/media";

/*
 * Tenant cabinet schemas (Stage 4.1). The parsed object becomes the
 * `change_requests.payload` — zod strips any extra key, so admin-only fields
 * (slug, category, floor, zone, is_active) can never enter a tenant proposal.
 */

const name = z.string().trim().min(1).max(80);
const optionalText = (max: number) =>
  z.string().trim().max(max).optional().default("");
const price = z.coerce.number().positive().max(1_000_000_000);
const checkbox = z.preprocess(
  (value) => value === "on" || value === "true" || value === true,
  z.boolean(),
);

/**
 * Stage 6.3: an image URL is optional; when present it must be one of ours
 * (a seed `/images/...` path or a public URL of this project's `media`
 * bucket — `isAllowedMediaUrl` rejects external hosts).
 */
const mediaUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (value) =>
      value === "" ||
      isAllowedMediaUrl(value, process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""),
    { message: "Invalid media URL" },
  )
  .optional()
  .default("");

/** Store card fields a tenant may propose (location stays admin-only). */
export const storeFieldsSchema = z.object({
  name_uz: name,
  name_ru: name,
  description_uz: optionalText(400),
  description_ru: optionalText(400),
  phone: optionalText(40),
  telegram_url: optionalText(120),
  hours: optionalText(60),
  photo_url: mediaUrl,
});
export type StoreFieldsInput = z.infer<typeof storeFieldsSchema>;

export const productAddSchema = z.object({
  name_uz: name,
  name_ru: name,
  price,
  image_url: mediaUrl,
});
export type ProductAddInput = z.infer<typeof productAddSchema>;

export const productUpdateSchema = z.object({
  product_id: z.coerce.number().int().positive(),
  name_uz: name,
  name_ru: name,
  price,
  is_available: checkbox,
  image_url: mediaUrl,
});
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;

/** datetime-local value ("YYYY-MM-DDTHH:mm") → ISO string. */
const dateTimeInput = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value)))
  .transform((value) => new Date(value).toISOString());

export const promoCreateSchema = z
  .object({
    title_uz: name,
    title_ru: name,
    description_uz: optionalText(300),
    description_ru: optionalText(300),
    starts_at: dateTimeInput,
    ends_at: dateTimeInput,
    image_url: mediaUrl,
  })
  .refine((value) => value.ends_at >= value.starts_at, { path: ["ends_at"] });
export type PromoCreateInput = z.infer<typeof promoCreateSchema>;
