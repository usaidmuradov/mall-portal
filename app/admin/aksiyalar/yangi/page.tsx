import type { Metadata } from "next";

import PromoEditor from "@/components/admin/PromoEditor";
import { getAdminStores } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.newPromo} — newmall` };
}

export default async function NewPromoPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const params = await searchParams;
  const stores = await getAdminStores(lang);

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.newPromo}
      </h2>
      <div className="mt-5">
        <PromoEditor t={t} stores={stores} errorCode={params.xato} />
      </div>
    </section>
  );
}
