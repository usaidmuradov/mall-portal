"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { isTotpCode, splitTotpFactors, twoFactorMode } from "@/lib/auth/mfa";
import { createClient } from "@/lib/supabase/client";

export type TwoFactorLabels = {
  checking: string;
  enrollTitle: string;
  enrollHint: string;
  secret: string;
  enrollNoApp: string;
  totpLinkLabel: string;
  enrollNoAppTail: string;
  challengeTitle: string;
  challengeHint: string;
  challengeReset: string;
  code: string;
  submit: string;
  submitting: string;
  errorCode: string;
  errorGeneric: string;
  accountLabel: string;
};

type Phase = "checking" | "enroll" | "challenge" | "error";

/** Where the admin lands after a successful code (session is aal2 now). */
const ADMIN_HOME = "/admin";

/** Renders `text`, turning `backtick` parts into small monospace code chips. */
function withCode(text: string) {
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code
        key={index}
        className="rounded bg-ink/5 px-1 py-0.5 font-mono text-[11px]"
      >
        {part}
      </code>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

const labelClass =
  "block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted";
const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-center font-mono text-lg tracking-[0.4em] outline-none transition-colors focus:border-ink";

/**
 * TOTP gate for admin accounts (Stage 5.1, Supabase MFA). The server page
 * guarantees this form is only reachable by an admin with an aal1 session;
 * the browser client either enrols a fresh authenticator (QR code + secret)
 * or challenges the verified factor. A successful code upgrades the session
 * JWT to aal2; @supabase/ssr rewrites the session cookies, so the redirect to
 * /admin lands on an aal2 session.
 */
export default function TwoFactorForm({
  email,
  labels,
}: {
  email: string;
  labels: TwoFactorLabels;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const [factorId, setFactorId] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<"" | "code">("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;

    async function boot() {
      const supabase = createClient();
      const { data: factors, error: factorsError } =
        await supabase.auth.mfa.listFactors();
      if (!active) return;
      if (factorsError || !factors) {
        setPhase("error");
        return;
      }
      const { verifiedId, unverifiedIds } = splitTotpFactors(factors.all);
      const mode = twoFactorMode("aal1", verifiedId !== null);
      if (mode === "challenge" && verifiedId) {
        setFactorId(verifiedId);
        setPhase("challenge");
        return;
      }
      // Enrolment: drop half-finished (unverified) factors, then start a new one.
      for (const id of unverifiedIds) {
        await supabase.auth.mfa.unenroll({ factorId: id });
      }
      const { data: enrolled, error: enrollError } =
        await supabase.auth.mfa.enroll({
          factorType: "totp",
          friendlyName: "newmall admin",
          issuer: "newmall",
        });
      if (!active) return;
      const totp = (
        enrolled as { totp?: { qr_code: string; secret: string } } | null
      )?.totp;
      if (enrollError || !enrolled || !totp?.qr_code || !totp.secret) {
        setPhase("error");
        return;
      }
      setFactorId(enrolled.id);
      setQrCode(totp.qr_code);
      setSecret(totp.secret);
      setPhase("enroll");
    }

    void boot();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = code.trim();
    if (!isTotpCode(trimmed)) {
      setError("code");
      return;
    }
    setError("");
    setPending(true);
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code: trimmed,
    });
    if (verifyError) {
      setPending(false);
      setError("code");
      return;
    }
    // The verify call rewrote the session cookies (aal2); the admin layout is
    // fetched from the server with that session, refresh() drops cached layout data.
    router.push(ADMIN_HOME);
    router.refresh();
  }

  if (phase === "checking") {
    return <p className="mt-8 text-sm text-muted">{labels.checking}</p>;
  }

  if (phase === "error") {
    return (
      <div className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7">
        <p className="text-sm">{labels.errorGeneric}</p>
      </div>
    );
  }

  const enrolling = phase === "enroll";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-8 grid gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-7"
    >
      <p className="rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 text-sm">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
          {labels.accountLabel}:{" "}
        </span>
        <span className="font-medium">{email}</span>
      </p>

      {enrolling ? (
        <>
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight">
              {labels.enrollTitle}
            </h2>
            <p className="mt-1 text-sm text-muted">{labels.enrollHint}</p>
          </div>
          <div className="flex justify-center">
            {/* Supabase returns the TOTP QR code as an SVG data URI. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrCode}
              alt={labels.enrollTitle}
              width={184}
              height={184}
              className="rounded-xl border border-border bg-white p-2"
            />
          </div>
          <div>
            <p className={labelClass}>{labels.secret}</p>
            <code className="mt-1.5 block break-all rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 font-mono text-xs">
              {secret}
            </code>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {labels.enrollNoApp}{" "}
              <a
                href={`https://totp.danhersam.com/#${secret}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline underline-offset-4"
              >
                {labels.totpLinkLabel}
              </a>{" "}
              {withCode(labels.enrollNoAppTail)}
            </p>
          </div>
        </>
      ) : (
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight">
            {labels.challengeTitle}
          </h2>
          <p className="mt-1 text-sm text-muted">{labels.challengeHint}</p>
          <p className="mt-2 text-xs text-muted">
            {withCode(labels.challengeReset)}
          </p>
        </div>
      )}

      <div>
        <label htmlFor="totp-code" className={labelClass}>
          {labels.code}
        </label>
        <input
          id="totp-code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          spellCheck={false}
          maxLength={6}
          value={code}
          onChange={(event) =>
            setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
          }
          placeholder="123456"
          className={inputClass}
        />
      </div>
      {error !== "" && (
        <p
          role="alert"
          className="rounded-xl border border-ink/15 bg-surface-muted px-3.5 py-2.5 text-sm"
        >
          {labels.errorCode}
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
