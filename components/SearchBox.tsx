"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { Lang } from "@/lib/i18n";

type Suggestion = { slug: string; name: string; meta: string };

type SearchBoxProps = {
  id: string;
  name?: string;
  defaultValue?: string;
  placeholder: string;
  label: string;
  lang: Lang;
  /** Accessible name for the monochrome clear (×) button shown while there is text. */
  clearLabel: string;
  inputClassName?: string;
  wrapperClassName?: string;
};

/**
 * Search input with live store suggestions (GET /api/suggest?q=…).
 * Typing "b" lists stores starting with b and narrows as the query grows;
 * picking a suggestion opens the store card. Enter still submits the form.
 * The clear (×) button is ours (monochrome): the native
 * `::-webkit-search-cancel-button` is hidden in globals.css (it renders blue).
 */
export default function SearchBox({
  id,
  name = "q",
  defaultValue = "",
  placeholder,
  label,
  lang,
  clearLabel,
  inputClassName = "",
  wrapperClassName = "relative",
}: SearchBoxProps) {
  const [value, setValue] = useState(defaultValue);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const query = value.trim();
    if (query === "") return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/suggest?q=${encodeURIComponent(query)}&lang=${lang}`,
          { signal: controller.signal },
        );
        if (!res.ok) return;
        const data = (await res.json()) as { suggestions?: Suggestion[] };
        const next = data.suggestions ?? [];
        setItems(next);
        setOpen(next.length > 0);
      } catch {
        // Aborted by a newer keystroke or offline — ignore.
      }
    }, 180);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [value, lang]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const visible = value.trim() !== "" && open ? items : [];

  const hasValue = value.trim() !== "";

  return (
    <div ref={wrapperRef} className={wrapperClassName}>
      <span className="relative block">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onFocus={() => {
            if (items.length > 0) setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder={placeholder}
          aria-label={label}
          autoComplete="off"
          className={inputClassName}
          // Keep the text clear of the × button once there is something to clear.
          style={hasValue ? { paddingRight: "2.75rem" } : undefined}
        />
        {hasValue && (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={() => {
              setValue("");
              setItems([]);
              setOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
              <path
                d="M4 4l8 8M12 4l-8 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </span>
      {visible.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-lift">
          {visible.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/dokonlar/${item.slug}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-surface-muted"
              >
                <span className="font-medium">{item.name}</span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  {item.meta}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
