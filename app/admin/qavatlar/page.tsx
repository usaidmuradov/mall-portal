import type { Metadata } from "next";
import Link from "next/link";

import { adminErrorText } from "@/components/admin/error-text";
import {
  adminBtnSm,
  adminCard,
  adminErrorBox,
  adminInputSm,
  adminLabel,
} from "@/components/admin/styles";
import { saveFloorAction } from "@/lib/admin/actions";
import { getAdminFloors, getAdminZones } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.floorsTitle} — newmall` };
}

export default async function AdminFloorsPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
}) {
  const { t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const params = await searchParams;
  const [floors, zones] = await Promise.all([
    getAdminFloors(),
    getAdminZones(),
  ]);

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.floorsTitle}
      </h2>
      {params.xato && (
        <p role="alert" className={adminErrorBox}>
          {adminErrorText(t, params.xato)}
        </p>
      )}

      <div className="mt-5 grid gap-5">
        {floors.map((floor) => {
          const floorZones = zones.filter(
            (zone) => zone.floor_id === floor.id,
          );
          return (
            <div key={floor.id} className={adminCard}>
              <h3 className="font-display text-lg font-semibold tracking-tight">
                {floor.number}-{t.catalog.floorSuffix}
              </h3>
              <form
                action={saveFloorAction}
                className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
              >
                <input type="hidden" name="id" value={floor.id} />
                <div>
                  <label
                    htmlFor={`floor-uz-${floor.id}`}
                    className={adminLabel}
                  >
                    {t.admin.fFloorNameUz}
                  </label>
                  <input
                    id={`floor-uz-${floor.id}`}
                    name="name_uz"
                    defaultValue={floor.name_uz}
                    required
                    maxLength={40}
                    className={adminInputSm}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`floor-ru-${floor.id}`}
                    className={adminLabel}
                  >
                    {t.admin.fFloorNameRu}
                  </label>
                  <input
                    id={`floor-ru-${floor.id}`}
                    name="name_ru"
                    defaultValue={floor.name_ru}
                    required
                    maxLength={40}
                    className={adminInputSm}
                  />
                </div>
                <button type="submit" className={adminBtnSm}>
                  {t.admin.save}
                </button>
              </form>

              <p className="mt-4 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
                {t.admin.zonesTitle} · {floorZones.length}
              </p>
              <ul className="mt-2 overflow-hidden rounded-xl border border-border">
                {floorZones.map((zone) => (
                  <li
                    key={zone.id}
                    className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-2.5 text-sm last:border-b-0"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
                      {zone.code}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-muted">
                      {zone.label || "—"}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {zone.storeSlug ?? t.admin.zoneFree}
                    </span>
                    <Link
                      href={`/admin/qavatlar/zona/${zone.id}`}
                      className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-muted"
                    >
                      {t.admin.edit} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
