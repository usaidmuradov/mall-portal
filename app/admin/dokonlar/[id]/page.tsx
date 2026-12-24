import type { Metadata } from "next";
import { notFound } from "next/navigation";

import DeleteForm from "@/components/admin/DeleteForm";
import ProductImages from "@/components/admin/ProductImages";
import StoreEditor from "@/components/admin/StoreEditor";
import { deleteStoreAction } from "@/lib/admin/actions";
import {
  getAdminCategories,
  getAdminFloors,
  getAdminStore,
  getAdminStoreProducts,
  getAdminZones,
} from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.edit} — newmall` };
}

export default async function EditStorePage({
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
  const storeId = Number(id);
  if (!Number.isInteger(storeId) || storeId <= 0) notFound();

  const query = await searchParams;
  const [store, categories, floors, zones, products] = await Promise.all([
    getAdminStore(storeId),
    getAdminCategories(),
    getAdminFloors(),
    getAdminZones(),
    getAdminStoreProducts(storeId),
  ]);
  if (!store) notFound();

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {store.name_uz}{" "}
        <span className="font-mono text-sm text-muted">/ {store.slug}</span>
      </h2>
      <div className="mt-5">
        <StoreEditor
          t={t}
          categories={categories}
          floors={floors}
          zones={zones}
          store={store}
          errorCode={query.xato}
        />
      </div>
      <div className="mt-4">
        <ProductImages t={t} storeId={store.id} products={products} errorCode={query.xato} />
      </div>
      <div className="mt-4">
        <DeleteForm
          action={deleteStoreAction}
          id={store.id}
          label={t.admin.delete}
          confirmText={t.admin.deleteConfirm}
          cancelLabel={t.admin.cancel}
        />
      </div>
    </section>
  );
}
