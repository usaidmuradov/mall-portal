import type { Metadata } from "next";

import SetPasswordForm from "@/components/SetPasswordForm";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.auth.setTitle} — newmall` };
}

/** Invite landing page (Stage 4.5): the invited user sets their own password. */
export default async function SetPasswordPage() {
  const { t } = await getDictionary();
  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        newmall / {t.auth.setTitle}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.auth.setTitle}
      </h1>
      <p className="mt-3 text-muted">{t.auth.setSubtitle}</p>
      <SetPasswordForm
        labels={{
          checking: t.auth.setChecking,
          passwordLabel: t.auth.setPassword,
          confirmLabel: t.auth.setConfirm,
          submit: t.auth.setSubmit,
          submitting: t.auth.setSubmitting,
          errorShort: t.auth.setErrorShort,
          errorMismatch: t.auth.setErrorMismatch,
          errorSave: t.auth.setErrorSave,
          expired: t.auth.setExpired,
          goLogin: t.auth.setGoLogin,
          accountLabel: t.auth.setAccount,
          showPassword: t.auth.showPassword,
          hidePassword: t.auth.hidePassword,
        }}
      />
    </div>
  );
}
