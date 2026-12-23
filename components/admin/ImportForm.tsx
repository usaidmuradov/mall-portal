"use client";

import { useActionState } from "react";

import {
  adminBtn,
  adminCard,
  adminErrorBox,
  adminLabel,
} from "@/components/admin/styles";
import type { ImportState } from "@/lib/admin/import";

export type ImportFormLabels = {
  title: string;
  hint: string;
  columnsLabel: string;
  columns: string;
  fileLabel: string;
  submit: string;
  submitting: string;
  /** Template with {created} and {updated} placeholders. */
  resultTpl: string;
  nothing: string;
  errorsTitle: string;
  /** Template with a {line} placeholder. */
  lineTpl: string;
};

export type ImportAction = (
  state: ImportState,
  formData: FormData,
) => Promise<ImportState>;

const fileInputClass =
  "mt-1.5 block w-full text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-ink file:px-4 file:py-2 file:font-mono file:text-[10px] file:font-medium file:uppercase file:tracking-[0.12em] file:text-white hover:file:bg-ink-soft";

/**
 * Admin CSV import card (Stage 5.3): file input + Server Action result via
 * useActionState (nothing is written when any row fails validation).
 */
export default function ImportForm({
  id,
  action,
  initialState,
  labels,
}: {
  id: string;
  action: ImportAction;
  initialState: ImportState;
  labels: ImportFormLabels;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className={`${adminCard} mt-6`}>
      <h3 className="font-display text-lg font-semibold tracking-tight">
        {labels.title}
      </h3>
      <p className="mt-1 text-sm text-muted">{labels.hint}</p>
      <p className="mt-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
        {labels.columnsLabel}
      </p>
      <code className="mt-1 block break-all rounded-xl border border-border bg-surface-muted px-3.5 py-2.5 font-mono text-xs">
        {labels.columns}
      </code>
      <form
        action={formAction}
        className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
      >
        <div>
          <label htmlFor={id} className={adminLabel}>
            {labels.fileLabel}
          </label>
          <input
            id={id}
            name="file"
            type="file"
            accept=".csv,text/csv"
            required
            className={fileInputClass}
          />
        </div>
        <button type="submit" disabled={pending} className={adminBtn}>
          {pending ? labels.submitting : labels.submit}
        </button>
      </form>
      {state.status === "ok" && (
        <p role="status" className={adminErrorBox}>
          {labels.resultTpl
            .replace("{created}", String(state.created))
            .replace("{updated}", String(state.updated))}
        </p>
      )}
      {state.status === "error" && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-ink/15 bg-surface-muted px-3.5 py-2.5 text-sm"
        >
          <p>{state.message || labels.nothing}</p>
          {state.issues.length > 0 && (
            <>
              <p className="mt-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                {labels.errorsTitle}
              </p>
              <ul className="mt-1 grid gap-1 text-sm">
                {state.issues.slice(0, 40).map((issue, index) => (
                  <li key={index} className="break-words">
                    <span className="mr-2 font-mono text-[10px] text-muted">
                      {labels.lineTpl.replace("{line}", String(issue.line))}
                    </span>
                    {issue.message}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
