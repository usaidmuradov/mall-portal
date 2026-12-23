"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import PasswordField from "@/components/PasswordField";
import { pillPrimary } from "@/components/pill";
import { parseInviteFragment } from "@/lib/auth/invite";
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
  accountLabel: string;
  showPassword: string;
  hidePassword: string;
};

type Phase = "checking" | "ready" | "expired";

/** Marks this tab as «invite link already consumed» so a reload keeps the form. */
const INVITE_FLAG = "nm_parol";

/** Where the new user lands after setting the password (role from profiles). */
function homeForRole(role: unknown): string {
  if (role === "superadmin" || role === "content_manager") return "/admin";
  if (role === "tenant") return "/kabinet";
  return "/";
}

/**
 * Set-password form for invited users (/parol).
 *
 * The invite email link goes through Supabase `/auth/v1/verify`, which
 * redirects here with the session tokens in the URL fragment
 * (`#access_token=…&refresh_token=…`, implicit flow). The @supabase/ssr
 * browser client is PKCE-only: it ignores hash tokens, so if another account
 * is signed in in this browser (e.g. the admin who sent the invite) the old
 * session would stay active and `updateUser` would change THAT account's
 * password (found in the 2026-12-23 review). The tokens are therefore read
 * here and applied explicitly with `setSession` before the form unlocks;
 * without tokens the form never opens (only an unlocked reload keeps it).
 */
export default function SetPasswordForm({
  labels,
}: {
  labels: SetPasswordLabels;
}) {
  const [phase, setPhase] = useState<Phase>("checking");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<"" | "short" | "mismatch" | "save">("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;

    async function boot() {
      const supabase = createClient();
      const tokens = parseInviteFragment(window.location.hash);

      if (tokens.error) {
        window.history.replaceState(null, "", window.location.pathname);
        setPhase("expired");
        return;
      }

      if (tokens.accessToken && tokens.refreshToken) {
        // Replace whatever session this browser had with the invited account.
        const { data, error: sessionError } = await supabase.auth.setSession({
          access_token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
        });
        // Drop the tokens from the address bar either way.
        window.history.replaceState(null, "", window.location.pathname);
        if (!active) return;
        if (sessionError || !data.session) {
          setPhase("expired");
          return;
        }
        try {
          window.sessionStorage.setItem(INVITE_FLAG, "1");
        } catch {
          // storage blocked — the form works, a reload just shows «expired»
        }
        setEmail(data.session.user.email ?? "");
        setPhase("ready");
        return;
      }

      // No tokens: only a reload of the page we just unlocked may continue.
      // A signed-in admin opening /parol by hand must not reach updateUser.
      let unlocked = false;
      try {
        unlocked = window.sessionStorage.getItem(INVITE_FLAG) === "1";
      } catch {
        unlocked = false;
      }
      if (unlocked) {
        const { data } = await supabase.auth.getUser();
        if (!active) return;
        if (data.user) {
          setEmail(data.user.email ?? "");
          setPhase("ready");
          return;
        }
      }
      setPhase("expired");
    }

    void boot();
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
    try {
      window.sessionStorage.removeItem(INVITE_FLAG);
    } catch {
      // nothing to clean up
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

  const passwordLabels = {
    show: labels.showPassword,
    hide: labels.hidePassword,
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7"
    >
      {email !== "" && (
        <p className="rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-sm">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            {labels.accountLabel}:{" "}
          </span>
          <span className="font-medium">{email}</span>
        </p>
      )}
      <PasswordField
        id="set-password"
        name="password"
        label={labels.passwordLabel}
        autoComplete="new-password"
        labels={passwordLabels}
        value={password}
        onChange={setPassword}
        maxLength={72}
      />
      <PasswordField
        id="set-confirm"
        name="confirm"
        label={labels.confirmLabel}
        autoComplete="new-password"
        labels={passwordLabels}
        value={confirm}
        onChange={setConfirm}
        maxLength={72}
      />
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
