import type { Metadata } from "next";

import DeleteForm from "@/components/admin/DeleteForm";
import { adminErrorText } from "@/components/admin/error-text";
import {
  adminBtn,
  adminBtnSm,
  adminCard,
  adminErrorBox,
  adminInput,
  adminInputSm,
  adminLabel,
} from "@/components/admin/styles";
import {
  deleteCategoryAction,
  saveCategoryAction,
} from "@/lib/admin/actions";
import { getAdminCategories } from "@/lib/admin/queries";
import { isAdminRole } from "@/lib/auth";
import { requireUser } from "@/lib/auth/session";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.catTitle} — newmall` };
}

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ xato?: string }>;
}) {
  const { t } = await getDictionary();
  const user = await requireUser();
  if (!isAdminRole(user.role)) return null;
  const params = await searchParams;
  const categories = await getAdminCategories();

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.catTitle}
      </h2>
      {params.xato && (
        <p role="alert" className={adminErrorBox}>
          {adminErrorText(t, params.xato)}
        </p>
      )}

      <form action={saveCategoryAction} className={`${adminCard} mt-5`}>
        <input type="hidden" name="id" value={0} />
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
          {t.admin.newCategory}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_6rem_auto] sm:items-end">
          <div>
            <label htmlFor="cat-new-slug" className={adminLabel}>
              {t.admin.fSlugShort}
            </label>
            <input
              id="cat-new-slug"
              name="slug"
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              maxLength={60}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="cat-new-uz" className={adminLabel}>
              {t.admin.fNameUz}
            </label>
            <input
              id="cat-new-uz"
              name="name_uz"
              required
              maxLength={60}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="cat-new-ru" className={adminLabel}>
              {t.admin.fNameRu}
            </label>
            <input
              id="cat-new-ru"
              name="name_ru"
              required
              maxLength={60}
              className={adminInput}
            />
          </div>
          <div>
            <label htmlFor="cat-new-sort" className={adminLabel}>
              {t.admin.fSortOrder}
            </label>
            <input
              id="cat-new-sort"
              name="sort_order"
              type="number"
              min={0}
              max={999}
              defaultValue={categories.length + 1}
              required
              className={adminInput}
            />
          </div>
          <button type="submit" className={adminBtn}>
            {t.admin.newCategory}
          </button>
        </div>
      </form>

      <ul className="mt-5 grid gap-3">
        {categories.map((category) => (
          <li
            key={category.id}
            className={`${adminCard} flex flex-wrap items-end gap-3 p-4`}
          >
            <form
              action={saveCategoryAction}
              className="grid flex-1 gap-3 sm:grid-cols-[1fr_1fr_1fr_6rem_auto] sm:items-end"
            >
              <input type="hidden" name="id" value={category.id} />
              <div>
                <label
                  htmlFor={`cat-slug-${category.id}`}
                  className={adminLabel}
                >
                  {t.admin.fSlugShort}
                </label>
                <input
                  id={`cat-slug-${category.id}`}
                  name="slug"
                  defaultValue={category.slug}
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={60}
                  className={adminInputSm}
                />
              </div>
              <div>
                <label htmlFor={`cat-uz-${category.id}`} className={adminLabel}>
                  {t.admin.fNameUz}
                </label>
                <input
                  id={`cat-uz-${category.id}`}
                  name="name_uz"
                  defaultValue={category.name_uz}
                  required
                  maxLength={60}
                  className={adminInputSm}
                />
              </div>
              <div>
                <label htmlFor={`cat-ru-${category.id}`} className={adminLabel}>
                  {t.admin.fNameRu}
                </label>
                <input
                  id={`cat-ru-${category.id}`}
                  name="name_ru"
                  defaultValue={category.name_ru}
                  required
                  maxLength={60}
                  className={adminInputSm}
                />
              </div>
              <div>
                <label
                  htmlFor={`cat-sort-${category.id}`}
                  className={adminLabel}
                >
                  {t.admin.fSortOrder}
                </label>
                <input
                  id={`cat-sort-${category.id}`}
                  name="sort_order"
                  type="number"
                  min={0}
                  max={999}
                  defaultValue={category.sort_order}
                  required
                  className={adminInputSm}
                />
              </div>
              <button type="submit" className={adminBtnSm}>
                {t.admin.save}
              </button>
            </form>
            <DeleteForm
              action={deleteCategoryAction}
              id={category.id}
              label={t.admin.delete}
              confirmText={t.admin.deleteConfirm}
              cancelLabel={t.admin.cancel}
              small
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
