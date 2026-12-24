"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { saveProductImageAction } from "@/lib/admin/actions";
import type { AdminProduct } from "@/lib/admin/queries";
import type { Dictionary } from "@/lib/i18n";

import { adminBtnGhostSm, adminBtnSm } from "./styles";

/**
 * One product row in the admin image section: styled Upload/Replace button
 * (hidden file input), Remove button, click-to-zoom preview. Picking a file
 * submits the row's form immediately; Remove posts `image_remove=on`.
 */
export default function ProductImageForm({
  t,
  storeId,
  product,
}: {
  t: Dictionary;
  storeId: number;
  product: AdminProduct;
}) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const removeRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const hasImage = product.image_url !== "";

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const submit = () => {
    setBusy(true);
    formRef.current?.requestSubmit();
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.[0]) return;
    if (removeRef.current) removeRef.current.value = "";
    submit();
  };

  const onRemove = () => {
    if (removeRef.current) removeRef.current.value = "on";
    submit();
  };

  return (
    <li className="grid gap-3 py-3 sm:grid-cols-[1fr_auto] sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        {hasImage ? (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.admin.photoZoom}
            className="group relative block size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-[#eceae4]"
          >
            <Image
              src={product.image_url}
              alt=""
              fill
              sizes="56px"
              className="object-cover transition-transform group-hover:scale-105"
            />
          </button>
        ) : (
          <span className="grid size-14 shrink-0 place-items-center rounded-lg border border-dashed border-border font-display text-lg text-muted">
            {product.name_uz.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-medium">{product.name_uz}</p>
          <p className="truncate text-xs text-muted">{product.name_ru}</p>
        </div>
      </div>

      <form
        ref={formRef}
        action={saveProductImageAction}
        className="flex flex-wrap items-center gap-2"
      >
        <input type="hidden" name="id" value={product.id} />
        <input type="hidden" name="store_id" value={storeId} />
        <input ref={removeRef} type="hidden" name="image_remove" defaultValue="" />
        <input
          ref={fileRef}
          type="file"
          name="image_file"
          accept="image/jpeg,image/png,image/webp"
          aria-label={`${product.name_uz} — ${t.admin.fPhoto}`}
          onChange={onFile}
          className="sr-only"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className={adminBtnSm}
        >
          {hasImage ? t.admin.photoReplace : t.admin.photoUpload}
        </button>
        {hasImage && (
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            className={adminBtnGhostSm}
          >
            {t.admin.fPhotoRemove}
          </button>
        )}
      </form>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.admin.photoZoom}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl bg-surface p-2"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#eceae4]">
              <Image
                src={product.image_url}
                alt=""
                fill
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 rounded-full bg-ink px-3 py-1 text-xs font-medium text-white"
            >
              {t.admin.photoClose}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
