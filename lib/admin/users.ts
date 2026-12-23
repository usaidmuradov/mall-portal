/**
 * Superadmin user-list helpers (Stage 4 review, 2026-12-23). Pure functions
 * so the ordering rules, the invitation history and the one-tenant-per-store
 * rule are unit-tested (tests/admin.test.ts).
 */

/** Fixed order of the users list: superadmin → content managers → tenants. */
export const ROLE_ORDER: Record<string, number> = {
  superadmin: 0,
  content_manager: 1,
  tenant: 2,
};

export type RoleOrderedUser = {
  role: string;
  fullName: string;
  email: string;
};

/** Users sorted by role (always the same sequence); alphabetical inside a role. */
export function sortUsersByRole<T extends RoleOrderedUser>(users: T[]): T[] {
  const unknown = Object.keys(ROLE_ORDER).length;
  return [...users].sort((a, b) => {
    const order = (ROLE_ORDER[a.role] ?? unknown) - (ROLE_ORDER[b.role] ?? unknown);
    if (order !== 0) return order;
    return (a.fullName || a.email).localeCompare(b.fullName || b.email, "uz");
  });
}

export type InviteTrackedUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  /** `invited_at` from Supabase Auth, ISO string ("" for accounts that were never invited). */
  invitedAt: string;
  /** Invitation accepted (email confirmed after the invite). */
  accepted: boolean;
};

/** Sent invitations — pending and accepted — newest first. */
export function invitationHistory<T extends InviteTrackedUser>(users: T[]): T[] {
  return users
    .filter((user) => user.invitedAt !== "")
    .sort((a, b) =>
      a.invitedAt < b.invitedAt ? 1 : a.invitedAt > b.invitedAt ? -1 : 0,
    );
}

export type StoreLink = { store_id: number; user_id: string };

/**
 * Store ids requested for `userId` that already belong to ANOTHER tenant.
 * A store belongs to one tenant, so these must be rejected before saving.
 */
export function conflictingStoreIds(
  wanted: number[],
  links: StoreLink[],
  userId: string,
): number[] {
  const taken = new Set(
    links.filter((link) => link.user_id !== userId).map((link) => link.store_id),
  );
  return wanted.filter((id) => taken.has(id));
}
