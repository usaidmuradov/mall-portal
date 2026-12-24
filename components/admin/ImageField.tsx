"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import type { Dictionary } from "@/lib/i18n";

import { adminBtnGhostSm, adminBtnSm } from "./styles";

/**
 * Image picker for admin edit forms (Stage 6.2 polish): a styled
 * «Upload / Replace» button (native file input stays hidden), click-to-zoom
 * modal, and a «Remove» button instead of a checkbox. The form's Save button
 * applies the file / removal (the hidden `removeName=on` field tells the action).
 */
export default function ImageField({
  name,
  removeName,
  currentUrl,
  t,
  note,
}: {
  name: string;
  removeName: string;
  currentUrl: string;
  t: Dictionary;
  /** Small helper line under the buttons (e.g. «after moderation»). */
  note?: string;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [remove, setRemove] = useState(false);
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [open, setOpen] = useState(false);

  const shownUrl = remove ? "" : currentUrl;
  // A picked (not yet uploaded) file is previewed immediately from a blob URL.
  const displayUrl = previewUrl !== "" ? previewUrl : shownUrl;

  useEffect(() => {
    return () => {
      if (previewUrl !== "") URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setPreviewUrl(file ? URL.createObjectURL(file) : "");
    setFileName(file ? file.name : "");
    if (file) setRemove(false);
  };

  const clearImage = () => {
    setRemove(true);
    setFileName("");
    setPreviewUrl("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-wrap items-start gap-4">
      <input type="hidden" name={removeName} value={remove ? "on" : ""} />
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        name={name}
        accept="image/jpeg,image/png,image/webp"
        onChange={onFile}
        className="sr-only"
      />

      {displayUrl !== "" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.admin.photoZoom}
          className="group relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-[#eceae4]"
        >
          <Image
            src={displayUrl}
            alt=""
            fill
            unoptimized={previewUrl !== ""}
            sizes="112px"
            className="object-cover transition-transform group-hover:scale-105"
          />
        </button>
      ) : (
        <span className="grid h-20 w-28 shrink-0 place-items-center rounded-xl border border-dashed border-border px-2 text-center text-xs text-muted">
          {t.admin.photoNone}
        </span>
      )}

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={adminBtnSm}
          >
            {displayUrl !== "" ? t.admin.photoReplace : t.admin.photoUpload}
          </button>
          {shownUrl !== "" && (
            <button type="button" onClick={clearImage} className={adminBtnGhostSm}>
              {t.admin.fPhotoRemove}
            </button>
          )}
        </div>
        {fileName !== "" && (
          <p className="mt-2 max-w-56 truncate text-xs text-muted">{fileName}</p>
        )}
        {remove && (
          <p className="mt-2 text-xs text-muted">{t.admin.photoSaveHint}</p>
        )}
        {note && <p className="mt-2 max-w-64 text-xs text-muted">{note}</p>}
      </div>

      {open && displayUrl !== "" && (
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
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-[#eceae4]">
              <Image
                src={displayUrl}
                alt=""
                fill
                unoptimized={previewUrl !== ""}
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
    </div>
  );
}
