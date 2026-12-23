import type { Metadata } from "next";

import ImportForm from "@/components/admin/ImportForm";
import { importProductsAction, importStoresAction } from "@/lib/admin/actions";
import {
  INITIAL_IMPORT_STATE,
  MAX_IMPORT_ROWS,
  PRODUCT_IMPORT_COLUMNS,
  STORE_IMPORT_COLUMNS,
} from "@/lib/admin/import";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDictionary();
  return { title: `${t.admin.importTitle} — newmall` };
}

/** Admin CSV import (Stage 5.3, PRD F10): stores and products from a table file. */
export default async function AdminImportPage() {
  const { t } = await getDictionary();
  const fileLabel = t.admin.importFileLabel.replace(
    "{max}",
    String(MAX_IMPORT_ROWS),
  );
  const shared = {
    columnsLabel: t.admin.importColumns,
    fileLabel,
    submit: t.admin.importSubmit,
    submitting: t.admin.importSubmitting,
    resultTpl: t.admin.importResult,
    nothing: t.admin.importNothing,
    errorsTitle: t.admin.importErrorsTitle,
    lineTpl: t.admin.importLine,
  };

  return (
    <section>
      <h2 className="font-display text-2xl font-semibold tracking-tight">
        {t.admin.importTitle}
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-muted">{t.admin.importHint}</p>

      <ImportForm
        id="import-stores-file"
        action={importStoresAction}
        initialState={INITIAL_IMPORT_STATE}
        labels={{
          ...shared,
          title: t.admin.importStoresTitle,
          hint: t.admin.importStoresHint,
          columns: STORE_IMPORT_COLUMNS.join(","),
        }}
      />
      <ImportForm
        id="import-products-file"
        action={importProductsAction}
        initialState={INITIAL_IMPORT_STATE}
        labels={{
          ...shared,
          title: t.admin.importProductsTitle,
          hint: t.admin.importProductsHint,
          columns: PRODUCT_IMPORT_COLUMNS.join(","),
        }}
      />
    </section>
  );
}
