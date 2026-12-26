"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type FilterOption = { value: string; label: string };

type FilterSelectBaseProps = {
  id: string;
  fieldLabel: string;
  allLabel: string;
  options: FilterOption[];
  value: string;
};

type FilterSelectProps = FilterSelectBaseProps &
  (
    | {
        /**
         * Controlled mode (map search, Stage 6.7 review): the caller owns the
         * state and the URL — picking an option just calls `onChange`.
         */
        onChange: (value: string) => void;
      }
    | {
        /** Catalog mode: applies the filter immediately via router.push. */
        param: "category" | "floor";
        filters: { q: string; category: string; floor: string };
      }
  );

/**
 * Custom monochrome dropdown for catalog and map filters (replaces the native
 * <select>, whose OS popup is blue and square — docs/DESIGN.md §1). Choosing
 * an option applies immediately: in catalog mode via router.push, in
 * controlled mode through `onChange`.
 */
export default function FilterSelect(props: FilterSelectProps) {
  const { id, fieldLabel, allLabel, options, value } = props;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const allOptions: FilterOption[] = [
    { value: "", label: allLabel },
    ...options,
  ];
  const selected =
    allOptions.find((option) => option.value === value) ?? allOptions[0];

  const apply = (nextValue: string) => {
    setOpen(false);
    if (nextValue === value) return;
    if ("onChange" in props) {
      props.onChange(nextValue);
      return;
    }
    const next = { ...props.filters, [props.param]: nextValue };
    const params = new URLSearchParams();
    if (next.q !== "") params.set("q", next.q);
    if (next.category !== "") params.set("category", next.category);
    if (next.floor !== "") params.set("floor", next.floor);
    const query = params.toString();
    router.push(query === "" ? "/dokonlar" : `/dokonlar?${query}`, {
      scroll: false,
    });
  };

  return (
    <div ref={rootRef} className="relative">
      <span
        id={`${id}-label`}
        className="block font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted"
      >
        {fieldLabel}
      </span>
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        // The accessible name contains the visible value (WCAG 2.5.3): «Kategoriya — Barcha kategoriyalar».
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => setOpen((previous) => !previous)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        className="mt-1.5 flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-ink/15 bg-surface px-3.5 text-left text-sm transition-colors hover:border-ink"
      >
        <span id={`${id}-value`} className="truncate">
          {selected.label}
        </span>
        <span
          aria-hidden="true"
          className={`text-muted transition-transform ${open ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="absolute left-0 top-full z-20 mt-2 w-full min-w-56 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-lift"
        >
          {allOptions.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
            >
              <button
                type="button"
                onClick={() => apply(option.value)}
                className={
                  option.value === value
                    ? "flex w-full items-center justify-between gap-2 rounded-lg bg-surface-muted px-3 py-2.5 text-left text-sm font-medium"
                    : "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface-muted"
                }
              >
                {option.label}
                {option.value === value && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
