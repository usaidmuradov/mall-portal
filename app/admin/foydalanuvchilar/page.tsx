import type { Metadata } from "next";

import Forbidden from "@/components/Forbidden";
import SelectField from "@/components/admin/SelectField";
import { adminErrorText } from "@/components/admin/error-text";
import {
  adminBtn,
  adminBtnSm,
  adminCard,
  adminErrorBox,
  adminInput,
  adminLabel,
} from "@/components/admin/styles";
import {
  inviteUserAction,
  updateUserRoleAction,
  updateUserStoresAction,
} from "@/lib/admin/actions";
import { getAdminStores, getAdminUsers } from "@/lib/admin/queries";
import { isSuperadminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.usersTitle} — newmall` };
}

/** Superadmin-only: invite by email, roles + store links of every account (Stages 3.4, 4.5). */
export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string; ok?: string; email?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  if (!isSuperadminRole(user.role)) {
    return <Forbidden t={t} homeHref="/admin" />;
  }
  const params = await searchParams;
  const [users, stores] = await Promise.all([
    getAdminUsers(),
    getAdminStores(lang),
  ]);

  const roleLabel: Record<string, string> = {
    superadmin: t.auth.roleSuperadmin,
    content_manager: t.auth.roleContentManager,
    tenant: t.auth.roleTenant,
  };
  const roleOptions = [
    { value: "superadmin", label: t.auth.roleSuperadmin },
    { value: "content_manager", label: t.auth.roleContentManager },
    { value: "tenant", label: t.auth.roleTenant },
  ];
  // `?ok=invited&email=...` — show the address only when it looks like one.
  const invitedEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(params.email ?? "")
    ? params.email
    : "";

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.usersTitle}
      </h2>
      {params.xato && (
        <p role="alert" className={adminErrorBox}>
          {adminErrorText(t, params.xato)}
        </p>
      )}
      {params.ok === "invited" && (
        <p role="status" className={adminErrorBox}>
          {t.admin.inviteSent}
          {invitedEmail ? `: ${invitedEmail}` : ""}
        </p>
      )}

      <div className={`${adminCard} mt-5`}>
        <h3 className="font-display text-lg font-semibold tracking-tight">
          {t.admin.inviteTitle}
        </h3>
        <p className="mt-1 text-sm text-muted">{t.admin.inviteHint}</p>
        <form
          action={inviteUserAction}
          className="mt-4 grid gap-3 lg:grid-cols-[1fr_1fr_12rem_auto] lg:items-end"
        >
          <div>
            <label htmlFor="invite-email" className={adminLabel}>
              {t.admin.inviteEmail}
            </label>
            <input
              id="invite-email"
              name="email"
              type="email"
              required
              autoComplete="off"
              spellCheck={false}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="invite-name" className={adminLabel}>
              {t.admin.inviteName}
            </label>
            <input
              id="invite-name"
              name="full_name"
              required
              maxLength={80}
              autoComplete="off"
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="invite-role" className={adminLabel}>
              {t.admin.fRole}
            </label>
            <SelectField
              id="invite-role"
              name="role"
              ariaLabel={t.admin.fRole}
              defaultValue="tenant"
              options={roleOptions}
            />
          </div>
          <button type="submit" className={adminBtn}>
            {t.admin.inviteSubmit}
          </button>
        </form>
      </div>

      <ul className="mt-5 grid gap-4">
        {users.map((account) => (
          <li key={account.id} className={adminCard}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {account.fullName || "—"}{" "}
                  {account.id === user.id && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {t.admin.youSuffix}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                  {account.email}
                </p>
              </div>
              <span className="flex shrink-0 flex-wrap items-center gap-2">
                <span className="rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                  {roleLabel[account.role] ?? account.role}
                </span>
                {account.invited && (
                  <span className="rounded-full border border-ink/15 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                    {t.admin.invitePending}
                  </span>
                )}
              </span>
            </div>

            {account.id !== user.id && (
              <form
                action={updateUserRoleAction}
                className="mt-4 flex flex-wrap items-end gap-3"
              >
                <input type="hidden" name="user_id" value={account.id} />
                <div className="w-56">
                  <label
                    htmlFor={`role-${account.id}`}
                    className={adminLabel}
                  >
                    {t.admin.fRole}
                  </label>
                  <SelectField
                    id={`role-${account.id}`}
                    name="role"
                    ariaLabel={t.admin.fRole}
                    defaultValue={account.role}
                    options={roleOptions}
                  />
                </div>
                <button type="submit" className={adminBtnSm}>
                  {t.admin.save}
                </button>
              </form>
            )}

            {account.role === "tenant" && (
              <form
                action={updateUserStoresAction}
                className="mt-4 border-t border-border pt-4"
              >
                <input type="hidden" name="user_id" value={account.id} />
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                  {t.admin.fStores}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {stores.map((store) => (
                    <label
                      key={store.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        name="store_ids"
                        value={store.id}
                        defaultChecked={account.storeIds.includes(store.id)}
                        className="h-4 w-4 accent-ink"
                      />
                      <span className="truncate">{store.name}</span>
                    </label>
                  ))}
                </div>
                <button type="submit" className={`${adminBtnSm} mt-3`}>
                  {t.admin.save}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
