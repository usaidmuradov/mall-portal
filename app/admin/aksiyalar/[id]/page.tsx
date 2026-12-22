import type { Metadata } from "next";
import { notFound } from "next/navigation";

import DeleteForm from "@/components/admin/DeleteForm";
import PromoEditor from "@/components/admin/PromoEditor";
import { deletePromoAction } from "@/lib/admin/actions";
import { getAdminPromo, getAdminStores } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.edit} — newmall` };
}

export default async function EditPromoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ xato?: string }>;
}) {
  const { lang, t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const { id } = await params;
  const promoId = Number(id);
  if (!Number.isInteger(promoId) || promoId <= 0) notFound();

  const query = await searchParams;
  const [promo, stores] = await Promise.all([
    getAdminPromo(lang, promoId),
    getAdminStores(lang),
  ]);
  if (!promo) notFound();

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {promo.title_uz}{" "}
        <span className="font-mono text-sm text-muted">
          / {promo.storeSlug}
        </span>
      </h2>
      <div className="mt-5">
        <PromoEditor
          t={t}
          stores={stores}
          promo={promo}
          errorCode={query.xato}
        />
      </div>
      <div className="mt-4">
        <DeleteForm
          action={deletePromoAction}
          id={promo.id}
          label={t.admin.delete}
          confirmText={t.admin.deleteConfirm}
          cancelLabel={t.admin.cancel}
        />
      </div>
    </section>
  );
}
