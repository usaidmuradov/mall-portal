"use client";

import { useState } from "react";

export type PasswordFieldLabels = {
  show: string;
  hide: string;
};

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  labels: PasswordFieldLabels;
  /** Controlled mode: pass `value` + `onChange`; omit both for a plain field. */
  value?: string;
  onChange?: (value: string) => void;
  maxLength?: number;
};

const labelClass =
  "block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted";
const inputClass =
  "h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 pr-11 text-sm outline-none transition-colors focus:border-ink";

/**
 * Password input with a show/hide eye toggle (docs/DESIGN.md: monochrome,
 * every control is ours — no native browser widgets). Used by /login and
 * /parol; the toggle is a type="button" so it never submits the form.
 */
export default function PasswordField({
  id,
  name,
  label,
  autoComplete,
  labels,
  value,
  onChange,
  maxLength,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const toggleLabel = visible ? labels.hide : labels.show;

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          maxLength={maxLength}
          value={value}
          onChange={
            onChange ? (event) => onChange(event.target.value) : undefined
          }
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setVisible((previous) => !previous)}
          aria-label={toggleLabel}
          aria-pressed={visible}
          title={toggleLabel}
          className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:text-ink"
        >
          {visible ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
              <path d="M4 4l16 16" />
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
