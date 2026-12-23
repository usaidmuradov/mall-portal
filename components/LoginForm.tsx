"use client";

import { useActionState } from "react";

import PasswordField from "@/components/PasswordField";
import { loginAction, type LoginState } from "@/lib/auth/actions";

export type LoginFormLabels = {
  emailLabel: string;
  passwordLabel: string;
  submit: string;
  submitting: string;
  errorInput: string;
  errorInvalid: string;
  errorRate: string;
  showPassword: string;
  hidePassword: string;
};

const initialState: LoginState = { error: "" };

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-sm outline-none transition-colors focus:border-ink";
const labelClass =
  "block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted";

/**
 * Login form — progressive enhancement via `useActionState`: the Server Action
 * validates with zod, signs in through Supabase Auth and redirects; on failure
 * it returns a neutral error code (never which field was wrong). `noValidate`
 * keeps browser-native bubbles out: empty fields come back as the styled
 * «errorInput» message from the action.
 */
export default function LoginForm({ labels }: { labels: LoginFormLabels }) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <form
      noValidate
      action={formAction}
      className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7"
    >
      <div>
        <label htmlFor="login-email" className={labelClass}>
          {labels.emailLabel}
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          className={fieldClass}
        />
      </div>
      <PasswordField
        id="login-password"
        name="password"
        label={labels.passwordLabel}
        autoComplete="current-password"
        labels={{ show: labels.showPassword, hide: labels.hidePassword }}
      />
      {state.error !== "" && (
        <p
          role="alert"
          className="rounded-xl border border-ink/15 bg-surface-muted px-3.5 py-2.5 text-sm"
        >
          {state.error === "invalid"
            ? labels.errorInvalid
            : state.error === "rate_limited"
              ? labels.errorRate
              : labels.errorInput}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-11 rounded-xl bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink-soft disabled:opacity-60"
      >
        {pending ? labels.submitting : labels.submit}
      </button>
    </form>
  );
}
