import type { Metadata } from "next";
import { redirect } from "next/navigation";

import TwoFactorForm from "@/components/TwoFactorForm";
import { homePathForRole, isAdminRole } from "@/lib/auth";
import { adminNeedsTwoFactor } from "@/lib/auth/mfa";
import { getAuthUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.mfa.title} — newmall` };
}

/**
 * Mandatory TOTP 2FA for admin roles (Stage 5.1, Supabase MFA). The page sits
 * outside /admin on purpose: the admin layout redirects aal1 sessions here,
 * so this route itself must not require aal2. Anonymous → /login; tenants →
 * their cabinet; admins who already verified → /admin.
 */
export default async function TwoFactorPage() {
  const { t } = await getDictionary();
  const user = await getAuthUser();
  if (!user) redirect("/login");
  if (!isAdminRole(user.role)) redirect(homePathForRole(user.role));
  if (!adminNeedsTwoFactor(user.role, user.aal)) redirect("/admin");

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        newmall / {t.mfa.title}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.mfa.title}
      </h1>
      <p className="mt-3 text-muted">{t.mfa.subtitle}</p>
      <TwoFactorForm
        email={user.email}
        labels={{
          checking: t.mfa.checking,
          enrollTitle: t.mfa.enrollTitle,
          enrollHint: t.mfa.enrollHint,
          secret: t.mfa.secret,
          enrollNoApp: t.mfa.enrollNoApp,
          totpLinkLabel: t.mfa.totpLinkLabel,
          enrollNoAppTail: t.mfa.enrollNoAppTail,
          challengeTitle: t.mfa.challengeTitle,
          challengeHint: t.mfa.challengeHint,
          challengeReset: t.mfa.challengeReset,
          code: t.mfa.code,
          submit: t.mfa.submit,
          submitting: t.mfa.submitting,
          errorCode: t.mfa.errorCode,
          errorGeneric: t.mfa.errorGeneric,
          accountLabel: t.auth.setAccount,
        }}
      />
    </div>
  );
}
