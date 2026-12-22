import { z } from "zod";

import { ROLES } from "@/lib/auth";

/** Checkbox from FormData: present ("on") → true, absent → false. */
const checkbox = z.preprocess(
  (value) => value === "on" || value === "true" || value === true,
  z.boolean(),
);

/** URL-safe slug: lowercase Latin letters, digits and single hyphens. */
export const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(60);

export const storeSchema = z.object({
  slug: slugField,
  name_uz: z.string().trim().min(1).max(80),
  name_ru: z.string().trim().min(1).max(80),
  category_id: z.coerce.number().int().positive(),
  floor_id: z.coerce.number().int().positive(),
  zone_id: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined
        ? null
        : Number(value),
    z.number().int().positive().nullable(),
  ),
  description_uz: z.string().trim().max(400).optional().default(""),
  description_ru: z.string().trim().max(400).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  telegram_url: z.string().trim().max(120).optional().default(""),
  hours: z.string().trim().max(60).optional().default(""),
  is_active: checkbox,
});
export type StoreInput = z.infer<typeof storeSchema>;

export const categorySchema = z.object({
  slug: slugField,
  name_uz: z.string().trim().min(1).max(60),
  name_ru: z.string().trim().min(1).max(60),
  sort_order: z.coerce.number().int().min(0).max(999),
});
export type CategoryInput = z.infer<typeof categorySchema>;

/** datetime-local value ("YYYY-MM-DDTHH:mm") → ISO string. */
const dateTimeInput = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !Number.isNaN(Date.parse(value)))
  .transform((value) => new Date(value).toISOString());

export const promoSchema = z
  .object({
    store_id: z.coerce.number().int().positive(),
    title_uz: z.string().trim().min(1).max(80),
    title_ru: z.string().trim().min(1).max(80),
    description_uz: z.string().trim().max(300).optional().default(""),
    description_ru: z.string().trim().max(300).optional().default(""),
    starts_at: dateTimeInput,
    ends_at: dateTimeInput,
    is_active: checkbox,
  })
  .refine((value) => value.ends_at >= value.starts_at, { path: ["ends_at"] });
export type PromoInput = z.infer<typeof promoSchema>;

export const floorSchema = z.object({
  name_uz: z.string().trim().min(1).max(40),
  name_ru: z.string().trim().min(1).max(40),
});
export type FloorInput = z.infer<typeof floorSchema>;

/** SVG polygon points: at least 3 "x,y" pairs separated by spaces. */
export function polygonOk(value: string): boolean {
  const points = value.trim().split(/\s+/);
  if (points.length < 3) return false;
  return points.every((point) => /^\d+(\.\d+)?,\d+(\.\d+)?$/.test(point));
}

export const zoneSchema = z.object({
  label: z.string().trim().max(40).optional().default(""),
  polygon: z.string().trim().min(1).max(4000).refine(polygonOk),
});
export type ZoneInput = z.infer<typeof zoneSchema>;

/* ------------------------ moderation (Stage 4.2) ------------------------ */

export const requestIdSchema = z.object({
  request_id: z.coerce.number().int().positive(),
});
export type RequestIdInput = z.infer<typeof requestIdSchema>;

export const moderationRejectSchema = z.object({
  request_id: z.coerce.number().int().positive(),
  review_note: z.string().trim().min(1).max(300),
});
export type ModerationRejectInput = z.infer<typeof moderationRejectSchema>;

/* ---------------------- users / roles (Stage 3.4) ---------------------- */

export const userRoleSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(ROLES),
});
export type UserRoleInput = z.infer<typeof userRoleSchema>;

export const userStoresSchema = z.object({
  user_id: z.string().uuid(),
  store_ids: z.array(z.coerce.number().int().positive()).max(50),
});
export type UserStoresInput = z.infer<typeof userStoresSchema>;

/* ------------------------ user invitations (Stage 4.5) ------------------------ */

/**
 * Superadmin invitation form (ARCHITECTURE §4.4, OPEN_QUESTIONS #23): the
 * invitee gets an email link and sets their own password on /parol. The email
 * is trimmed and lowercased like the login form; `full_name` is copied into
 * the profile by the `handle_new_user` trigger.
 */
export const userInviteSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  full_name: z.string().trim().min(2).max(80),
  role: z.enum(ROLES),
});
export type UserInviteInput = z.infer<typeof userInviteSchema>;

export type InviteErrorCode = "exists" | "bad_email" | "rate_limit" | "invite";

/** Map a Supabase Auth admin error (`inviteUserByEmail`) to a `?xato=` code. */
export function inviteErrorCode(
  code: string | undefined,
  message: string,
): InviteErrorCode {
  const c = (code ?? "").toLowerCase();
  const m = message.toLowerCase();
  if (
    c === "email_exists" ||
    c === "user_already_exists" ||
    m.includes("already been registered") ||
    m.includes("already exists")
  ) {
    return "exists";
  }
  if (c === "email_address_invalid" || m.includes("is invalid")) {
    return "bad_email";
  }
  if (
    c === "over_email_send_rate_limit" ||
    c === "over_request_rate_limit" ||
    m.includes("rate limit")
  ) {
    return "rate_limit";
  }
  return "invite";
}

/** ISO timestamp → value for <input type="datetime-local"> (server local time). */
export function toLocalInput(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
