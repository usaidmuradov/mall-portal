import type { AdminProduct } from "@/lib/admin/queries";
import type { Dictionary } from "@/lib/i18n";

import { adminErrorText } from "./error-text";
import ProductImageForm from "./ProductImageForm";
import { adminCard } from "./styles";

/** Store page section: upload/remove a photo for each product (Stage 6.2). */
export default function ProductImages({
  t,
  storeId,
  products,
  errorCode,
}: {
  t: Dictionary;
  storeId: number;
  products: AdminProduct[];
  errorCode?: string;
}) {
  return (
    <section id="products" className={adminCard}>
      <h3 className="font-display text-lg font-semibold tracking-tight">
        {t.admin.productsImagesTitle}
      </h3>
      <p className="mt-1 text-sm text-muted">{t.admin.productsImagesHint}</p>
      {errorCode === "photo" && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-ink/15 bg-surface-muted px-3.5 py-2.5 text-sm"
        >
          {adminErrorText(t, errorCode)}
        </p>
      )}
      {products.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t.store.noProducts}</p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {products.map((product) => (
            <ProductImageForm
              key={product.id}
              t={t}
              storeId={storeId}
              product={product}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
