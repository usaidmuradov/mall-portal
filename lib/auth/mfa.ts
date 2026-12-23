import { isAdminRole, type Role } from "@/lib/auth";

/**
 * Two-factor gate for admin roles (Stage 5.1, Supabase MFA / TOTP).
 *
 * Supabase puts the authenticator assurance level in the access-token JWT
 * (`aal` claim): `aal1` = password only, `aal2` = password + a TOTP code.
 * Admin roles (superadmin, content_manager) may only use /admin with aal2;
 * tenants never need a second factor. Pure helpers so the rules are tested
 * (tests/auth.test.ts); the session/server wiring lives in lib/auth/session.ts
 * and app/admin/layout.tsx.
 */
export type MfaLevel = "aal1" | "aal2";

/** True when this session must go through /2fa before touching /admin. */
export function adminNeedsTwoFactor(
  role: Role,
  currentLevel: string | null | undefined,
): boolean {
  return isAdminRole(role) && currentLevel !== "aal2";
}

export type TwoFactorMode = "allow" | "challenge" | "enroll";

/**
 * What the /2fa page shows: `allow` when the session is already aal2,
 * `challenge` when a verified TOTP factor exists, `enroll` otherwise.
 */
export function twoFactorMode(
  currentLevel: string | null | undefined,
  hasVerifiedTotp: boolean,
): TwoFactorMode {
  if (currentLevel === "aal2") return "allow";
  return hasVerifiedTotp ? "challenge" : "enroll";
}

export type FactorLike = {
  id: string;
  factor_type?: string;
  status?: string;
};

/**
 * Split a user's factors: the verified TOTP factor id (if any) and the
 * unverified TOTP ids left over from an abandoned enrolment (those are
 * removed before a fresh QR is created). Other factor types are ignored.
 */
export function splitTotpFactors(factors: FactorLike[]): {
  verifiedId: string | null;
  unverifiedIds: string[];
} {
  let verifiedId: string | null = null;
  const unverifiedIds: string[] = [];
  for (const factor of factors) {
    if (factor.factor_type !== "totp") continue;
    if (factor.status === "verified") {
      if (verifiedId === null) verifiedId = factor.id;
    } else {
      unverifiedIds.push(factor.id);
    }
  }
  return { verifiedId, unverifiedIds };
}

/** A TOTP code is exactly 6 digits (surrounding spaces are ignored). */
export function isTotpCode(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}
