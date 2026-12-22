import type { Metadata } from "next";

import StoreEditor from "@/components/admin/StoreEditor";
import {
  getAdminCategories,
  getAdminFloors,
  getAdminZones,
} from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.newStore} — newmall` };
}

export default async function NewStorePage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
}) {
  const { t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const params = await searchParams;
  const [categories, floors, zones] = await Promise.all([
    getAdminCategories(),
    getAdminFloors(),
    getAdminZones(),
  ]);

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.newStore}
      </h2>
      <div className="mt-5">
        <StoreEditor
          t={t}
          categories={categories}
          floors={floors}
          zones={zones}
          errorCode={params.xato}
        />
      </div>
    </section>
  );
}
