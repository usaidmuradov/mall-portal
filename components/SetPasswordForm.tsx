"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { pillPrimary } from "@/components/pill";
import { createClient } from "@/lib/supabase/client";

export type SetPasswordLabels = {
  checking: string;
  passwordLabel: string;
  confirmLabel: string;
  submit: string;
  submitting: string;
  errorShort: string;
  errorMismatch: string;
  errorSave: string;
  expired: string;
  goLogin: string;
};

type Phase = "checking" | "ready" | "expired";

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-sm outline-none transition-colors focus:border-ink";
const labelClass =
  "block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted";

/** Where the new user lands after setting the password (role from profiles). */
function homeForRole(role: unknown): string {
  if (role === "superadmin" || role === "content_manager") return "/admin";
  if (role === "tenant") return "/kabinet";
  return "/";
}

/**
 * Set-password form for invited users (/parol). The invite link redirects
 * here with the session tokens in the URL fragment; the browser client
 * detects them, stores the session in cookies, and `updateUser({ password })`
 * finishes the account. No Server Action: the session lives in the browser.
 */
export default function SetPasswordForm({
  labels,
}: {
  labels: SetPasswordLabels;
}) {
  const [phase, setPhase] = useState<Phase>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<"" | "short" | "mismatch" | "save">("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    // getSession waits for the client to pick up #access_token from the URL.
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session) {
        setPhase("ready");
        // Drop the tokens from the address bar once they are in cookies.
        window.history.replaceState(null, "", window.location.pathname);
      } else {
        setPhase("expired");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 6) {
      setError("short");
      return;
    }
    if (password !== confirm) {
      setError("mismatch");
      return;
    }
    setError("");
    setPending(true);
    const supabase = createClient();
    const { error: saveError } = await supabase.auth.updateUser({ password });
    if (saveError) {
      setPending(false);
      setError("save");
      return;
    }
    const { data: userData } = await supabase.auth.getUser();
    let path = "/";
    if (userData.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userData.user.id)
        .maybeSingle();
      path = homeForRole(profile?.role);
    }
    window.location.assign(path);
  }

  if (phase === "checking") {
    return <p className="mt-8 text-sm text-muted">{labels.checking}</p>;
  }

  if (phase === "expired") {
    return (
      <div className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7">
        <p className="text-sm">{labels.expired}</p>
        <Link href="/login" className={`${pillPrimary} justify-center`}>
          {labels.goLogin}
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7"
    >
      <div>
        <label htmlFor="set-password" className={labelClass}>
          {labels.passwordLabel}
        </label>
        <input
          id="set-password"
          name="password"
          type="password"
          required
          minLength={6}
          maxLength={72}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="set-confirm" className={labelClass}>
          {labels.confirmLabel}
        </label>
        <input
          id="set-confirm"
          name="confirm"
          type="password"
          required
          minLength={6}
          maxLength={72}
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          className={fieldClass}
        />
      </div>
      {error !== "" && (
        <p
          role="alert"
          className="rounded-xl border border-ink/15 bg-surface-muted px-3.5 py-2.5 text-sm"
        >
          {error === "short"
            ? labels.errorShort
            : error === "mismatch"
              ? labels.errorMismatch
              : labels.errorSave}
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
