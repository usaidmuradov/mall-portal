import type { Metadata } from "next";

import RequestPayload from "@/components/admin/RequestPayload";
import {
  adminBtn,
  adminBtnGhost,
  adminCard,
  adminErrorBox,
  adminInput,
  adminLabel,
} from "@/components/admin/styles";
import {
  approveRequestAction,
  rejectRequestAction,
} from "@/lib/admin/actions";
import { getAdminRequests } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.moderationTitle} — newmall` };
}

/** Moderation queue (Stage 4.2): approve with re-validation or reject with a reason. */
export default async function AdminModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string; ok?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;

  const params = await searchParams;
  const { pending, history } = await getAdminRequests(lang);

  const banner =
    params.ok === "approved"
      ? t.admin.modOkApproved
      : params.ok === "rejected"
        ? t.admin.modOkRejected
        : "";
  const error =
    params.xato === "input"
      ? t.admin.modErrInput
      : params.xato === "not_pending"
        ? t.admin.modErrNotPending
        : params.xato
          ? t.admin.modErrApply
          : "";

  const statusLabel: Record<string, string> = {
    pending: t.cabinet.stPending,
    approved: t.cabinet.stApproved,
    rejected: t.cabinet.stRejected,
  };
  const kindLabel: Record<string, string> = {
    store_update: t.cabinet.kindStore,
    product_add: t.cabinet.kindProductAdd,
    product_update: t.cabinet.kindProductUpdate,
    promo_create: t.cabinet.kindPromo,
  };
  const statusClass = (status: string) =>
    status === "approved"
      ? "rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white"
      : "rounded-full border border-ink/15 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted";

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.moderationTitle} ({pending.length})
      </h2>
      {banner && (
        <p role="status" className={adminErrorBox}>
          {banner}
        </p>
      )}
      {error && (
        <p role="alert" className={adminErrorBox}>
          {error}
        </p>
      )}

      <h3 className="mt-6 font-display text-lg font-semibold tracking-tight">
        {t.admin.modPending}
      </h3>
      {pending.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
          {t.admin.modEmpty}
        </p>
      ) : (
        <ul className="mt-4 grid gap-4">
          {pending.map((request) => (
            <li key={request.id} className={adminCard}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  {kindLabel[request.kind] ?? request.kind}
                  <span className="ml-2 font-mono text-[11px] font-normal text-muted">
                    {request.storeName} · {request.submitterName}
                  </span>
                </p>
                <span className={statusClass(request.status)}>
                  {statusLabel[request.status] ?? request.status}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {formatDate(request.createdAt, lang)}
              </p>

              <RequestPayload request={request} t={t} lang={lang} />

              <div className="mt-4 grid gap-4 border-t border-border pt-4 lg:grid-cols-2">
                <form action={approveRequestAction} className="flex items-end">
                  <input type="hidden" name="request_id" value={request.id} />
                  <button type="submit" className={adminBtn}>
                    {t.admin.modApprove}
                  </button>
                </form>
                <form
                  action={rejectRequestAction}
                  className="flex flex-wrap items-end gap-3"
                >
                  <input type="hidden" name="request_id" value={request.id} />
                  <div className="min-w-48 flex-1">
                    <label
                      htmlFor={`note-${request.id}`}
                      className={adminLabel}
                    >
                      {t.admin.modNote}
                    </label>
                    <input
                      id={`note-${request.id}`}
                      name="review_note"
                      required
                      maxLength={300}
                      className={adminInput}
                    />
                  </div>
                  <button type="submit" className={adminBtnGhost}>
                    {t.admin.modReject}
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-10 font-display text-lg font-semibold tracking-tight">
        {t.admin.modHistory}
      </h3>
      {history.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
          {t.admin.modHistoryEmpty}
        </p>
      ) : (
        <ul className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
          {history.map((request) => (
            <li
              key={request.id}
              className="border-b border-border px-5 py-3.5 last:border-b-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">
                  {kindLabel[request.kind] ?? request.kind}
                  <span className="ml-2 font-mono text-[11px] font-normal text-muted">
                    {request.storeName} · {request.submitterName}
                  </span>
                </p>
                <span className={statusClass(request.status)}>
                  {statusLabel[request.status] ?? request.status}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {formatDate(request.reviewedAt || request.createdAt, lang)}
              </p>
              {request.reviewNote !== "" && (
                <p className="mt-2 text-sm text-muted">
                  {t.admin.modNoteLabel}: {request.reviewNote}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
