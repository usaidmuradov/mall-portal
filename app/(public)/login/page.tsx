import type { Metadata } from "next";
import { redirect } from "next/navigation";

import LoginForm from "@/components/LoginForm";
import { homePathForRole } from "@/lib/auth";
import { getAuthUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.auth.title} — newmall` };
}

export default async function LoginPage() {
  const { t } = await getDictionary();
  const user = await getAuthUser();
  if (user) redirect(homePathForRole(user.role));

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        newmall / {t.auth.title}
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.auth.title}
      </h1>
      <p className="mt-3 text-muted">{t.auth.subtitle}</p>
      <LoginForm
        labels={{
          emailLabel: t.auth.emailLabel,
          passwordLabel: t.auth.passwordLabel,
          submit: t.auth.submit,
          submitting: t.auth.submitting,
          errorInput: t.auth.errorInput,
          errorInvalid: t.auth.errorInvalid,
          errorRate: t.auth.errorRate,
          showPassword: t.auth.showPassword,
          hidePassword: t.auth.hidePassword,
        }}
      />
    </div>
  );
}
