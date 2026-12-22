import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import Forbidden from "@/components/Forbidden";
import { canAccessCabinet, homePathForRole } from "@/lib/auth";
import { getAuthUser } from "@/lib/auth/session";
import { format, getDictionary } from "@/lib/i18n";

/**
 * Tenant cabinet guard: anonymous → /login; wrong role (admin) → 403 notice
 * with a link back to /admin.
 */
export default async function KabinetLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { t } = await getDictionary();
  const user = await getAuthUser();
  if (!user) redirect("/login");
  if (!canAccessCabinet(user.role)) {
    return <Forbidden t={t} homeHref={homePathForRole(user.role)} />;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        newmall / {t.cabinet.title}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.cabinet.title}
      </h1>
      <p className="mt-3 text-muted">
        {format(t.cabinet.welcome, { name: user.fullName || user.email })}
      </p>
      <div className="mt-8">{children}</div>
    </div>
  );
}
