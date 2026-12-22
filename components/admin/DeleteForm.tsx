"use client";

import { useEffect, useState } from "react";

/**
 * Delete button + centred confirm modal (docs/DESIGN.md: no `window.confirm`).
 * The modal posts the id to a Server Action; Escape and the overlay cancel.
 */
export default function DeleteForm({
  action,
  id,
  label,
  confirmText,
  cancelLabel,
  small = false,
}: {
  action: (formData: FormData) => Promise<void>;
  id: number;
  label: string;
  confirmText: string;
  cancelLabel: string;
  small?: boolean;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const triggerClass = small
    ? "inline-flex h-9 items-center justify-center rounded-lg border border-ink/15 px-4 text-xs font-medium transition-colors hover:border-ink hover:bg-ink hover:text-white"
    : "inline-flex h-11 items-center justify-center rounded-xl border border-ink/15 px-5 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-white";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={triggerClass}
      >
        {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label={cancelLabel}
            onClick={() => setOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="relative w-full max-w-sm rounded-2xl border border-border bg-surface p-6 shadow-lift"
          >
            <p className="font-display text-lg font-semibold tracking-tight">
              {label}?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {confirmText}
            </p>
            <form
              action={action}
              className="mt-6 flex flex-wrap items-center justify-end gap-3"
            >
              <input type="hidden" name="id" value={id} />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-ink/15 px-5 text-sm font-medium transition-colors hover:border-ink"
              >
                {cancelLabel}
              </button>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
              >
                {label}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
