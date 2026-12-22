import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { adminErrorText } from "@/components/admin/error-text";
import {
  adminBtn,
  adminBtnGhost,
  adminCard,
  adminErrorBox,
  adminInput,
  adminLabel,
  adminTextarea,
} from "@/components/admin/styles";
import { saveZoneAction } from "@/lib/admin/actions";
import { getAdminZone } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.zoneCode} — newmall` };
}

export default async function EditZonePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ xato?: string }>;
}) {
  const { t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const { id } = await params;
  const zoneId = Number(id);
  if (!Number.isInteger(zoneId) || zoneId <= 0) notFound();

  const query = await searchParams;
  const zone = await getAdminZone(zoneId);
  if (!zone) notFound();

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {zone.code}{" "}
        <span className="font-mono text-sm text-muted">
          / {zone.floorNumber}-{t.catalog.floorSuffix}
          {zone.storeSlug ? ` · ${zone.storeSlug}` : ""}
        </span>
      </h2>
      <form action={saveZoneAction} className={`${adminCard} mt-5`}>
        <input type="hidden" name="id" value={zone.id} />
        {query.xato && (
          <p role="alert" className={`${adminErrorBox} mb-5 mt-0`}>
            {adminErrorText(t, query.xato)}
          </p>
        )}
        <div>
          <label htmlFor="zone-label" className={adminLabel}>
            {t.admin.zoneLabel}
          </label>
          <input
            id="zone-label"
            name="label"
            defaultValue={zone.label}
            maxLength={40}
            className={adminInput}
          />
        </div>
        <div className="mt-4">
          <label htmlFor="zone-polygon" className={adminLabel}>
            {t.admin.zonePolygon}
          </label>
          <textarea
            id="zone-polygon"
            name="polygon"
            defaultValue={zone.polygon}
            required
            className={adminTextarea}
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" className={adminBtn}>
            {t.admin.save}
          </button>
          <Link href="/admin/qavatlar" className={adminBtnGhost}>
            {t.admin.cancel}
          </Link>
        </div>
      </form>
    </section>
  );
}
