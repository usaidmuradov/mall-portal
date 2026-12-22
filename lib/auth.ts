import { z } from "zod";

/** Roles stored in `profiles.role` (supabase/migrations/20261219000001_init.sql). */
export const ROLES = ["superadmin", "content_manager", "tenant"] as const;
export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return (
    typeof value === "string" && (ROLES as readonly string[]).includes(value)
  );
}

/** Admin area = superadmin + content manager; tenants get their own cabinet. */
export function isAdminRole(role: Role): boolean {
  return role === "superadmin" || role === "content_manager";
}

/** The cabinet area belongs to tenants only; admins work in /admin. */
export function canAccessCabinet(role: Role): boolean {
  return role === "tenant";
}

/** User and role management (Stage 3.4) is superadmin-only. */
export function isSuperadminRole(role: Role): boolean {
  return role === "superadmin";
}

/** Landing page per role: admins → /admin, tenants → /kabinet. */
export function homePathForRole(role: Role): string {
  return isAdminRole(role) ? "/admin" : "/kabinet";
}

/**
 * Login form (zod). Email is trimmed and lowercased; the password rule is the
 * minimum Supabase Auth accepts. The Server Action re-runs this schema.
 */
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(6).max(72),
});

export type LoginInput = z.infer<typeof loginSchema>;
