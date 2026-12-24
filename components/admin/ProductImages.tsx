import Image from "next/image";

import { saveProductImageAction } from "@/lib/admin/actions";
import type { AdminProduct } from "@/lib/admin/queries";
import type { Dictionary } from "@/lib/i18n";

import { adminBtnSm, adminCard } from "./styles";

/** Store page section: upload/remove a photo for each product (Stage 6.2). */
export default function ProductImages({
  t,
  storeId,
  products,
}: {
  t: Dictionary;
  storeId: number;
  products: AdminProduct[];
}) {
  return (
    <section id="products" className={adminCard}>
      <h3 className="font-display text-lg font-semibold tracking-tight">
        {t.admin.productsImagesTitle}
      </h3>
      <p className="mt-1 text-sm text-muted">{t.admin.productsImagesHint}</p>
      {products.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t.store.noProducts}</p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {products.map((product) => (
            <li
              key={product.id}
              className="grid gap-3 py-3 sm:grid-cols-[auto_1fr_auto] sm:items-center"
            >
              {product.image_url !== "" ? (
                <span className="relative block size-14 overflow-hidden rounded-lg border border-border bg-[#eceae4]">
                  <Image
                    src={product.image_url}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </span>
              ) : (
                <span className="grid size-14 place-items-center rounded-lg border border-dashed border-border font-display text-lg text-muted">
                  {product.name_uz.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate font-medium">{product.name_uz}</p>
                <p className="truncate text-xs text-muted">{product.name_ru}</p>
              </div>
              <form
                action={saveProductImageAction}
                encType="multipart/form-data"
                className="flex flex-wrap items-center gap-2"
              >
                <input type="hidden" name="id" value={product.id} />
                <input type="hidden" name="store_id" value={storeId} />
                <input
                  type="file"
                  name="image_file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label={`${product.name_uz} — ${t.admin.fPhoto}`}
                  className="max-w-44 text-xs"
                />
                <button type="submit" className={adminBtnSm}>
                  {t.admin.productPhotoSave}
                </button>
                {product.image_url !== "" && (
                  <label className="flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      name="image_remove"
                      className="h-3.5 w-3.5 accent-ink"
                    />
                    {t.admin.fPhotoRemove}
                  </label>
                )}
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
