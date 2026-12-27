import Link from "next/link";

import LangSwitcher from "@/components/LangSwitcher";
import { homePathForRole, isAdminRole } from "@/lib/auth";
import { logoutAction } from "@/lib/auth/actions";
import { adminNeedsTwoFactor } from "@/lib/auth/mfa";
import { getAuthUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export default async function Header() {
  const { lang, t } = await getDictionary();
  const user = await getAuthUser();
  // An admin who entered the password but has not passed 2FA yet (aal1) is only
  // half signed in: show «2FA ni yakunlash» + Chiqish instead of name, role and
  // the admin link — those appear once the session is aal2.
  const mfaPending = user ? adminNeedsTwoFactor(user.role, user.aal) : false;

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/dokonlar", label: t.nav.stores },
    { href: "/xarita", label: t.nav.map },
    { href: "/aksiyalar", label: t.nav.promos },
  ];

  const roleLabel = user
    ? {
        superadmin: t.auth.roleSuperadmin,
        content_manager: t.auth.roleContentManager,
        tenant: t.auth.roleTenant,
      }[user.role]
    : "";

  return (
    <header className="sticky top-0 z-30">
      <div className="border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="font-display text-lg font-semibold uppercase tracking-[0.22em]"
          >
            newmall
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                {mfaPending ? (
                  <Link
                    href="/2fa"
                    className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink hover:bg-ink hover:text-white"
                  >
                    {t.auth.mfaPending}
                  </Link>
                ) : (
                  <>
                    <span className="hidden max-w-56 truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted md:inline">
                      {user.fullName || user.email} · {roleLabel}
                    </span>
                    <Link
                      href={homePathForRole(user.role)}
                      className="hidden rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink hover:bg-ink hover:text-white sm:inline-block"
                    >
                      {isAdminRole(user.role) ? t.auth.adminLink : t.auth.cabinetLink}
                    </Link>
                  </>
                )}
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink hover:bg-ink hover:text-white"
                  >
                    {t.auth.logout}
                  </button>
                </form>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                {t.auth.loginLink}
              </Link>
            )}
            <LangSwitcher lang={lang} />
          </div>
        </div>
      </div>

      <nav aria-label={t.nav.label} className="bg-ink text-white">
        <div className="mx-auto flex h-11 w-full max-w-6xl items-center gap-6 overflow-x-auto px-4 sm:gap-8 sm:px-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-white/75 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
