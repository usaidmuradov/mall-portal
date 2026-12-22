import type { Metadata } from "next";

import Forbidden from "@/components/Forbidden";
import SelectField from "@/components/admin/SelectField";
import { adminErrorText } from "@/components/admin/error-text";
import {
  adminBtnSm,
  adminCard,
  adminErrorBox,
  adminLabel,
} from "@/components/admin/styles";
import {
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

/** Superadmin-only: roles + store links of every account (Stage 3.4). */
export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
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
              <span className="shrink-0 rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                {roleLabel[account.role] ?? account.role}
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
