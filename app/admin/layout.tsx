import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import Forbidden from "@/components/Forbidden";
import { homePathForRole, isAdminRole } from "@/lib/auth";
import { adminNeedsTwoFactor } from "@/lib/auth/mfa";
import { getAuthUser } from "@/lib/auth/session";
import { format, getDictionary } from "@/lib/i18n";

/**
 * Admin area guard: anonymous → /login; wrong role (tenant) → 403 notice
 * with a link to /kabinet; admin with a password-only session (aal1) → /2fa
 * (Stage 5.1: TOTP is mandatory for admin roles). RLS stays the second layer
 * (page code is guarded here, and sensitive actions re-check the role).
 */
export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { t } = await getDictionary();
  const user = await getAuthUser();
  if (!user) redirect("/login");
  if (!isAdminRole(user.role)) {
    return <Forbidden t={t} homeHref={homePathForRole(user.role)} />;
  }
  if (adminNeedsTwoFactor(user.role, user.aal)) redirect("/2fa");

  const roleLabel =
    user.role === "superadmin"
      ? t.auth.roleSuperadmin
      : t.auth.roleContentManager;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        newmall / {t.admin.title}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.admin.title}
      </h1>
      <p className="mt-3 text-muted">
        {format(t.admin.welcome, {
          name: user.fullName || user.email,
          role: roleLabel,
        })}
      </p>
      <div className="mt-8">{children}</div>
    </div>
  );
}
