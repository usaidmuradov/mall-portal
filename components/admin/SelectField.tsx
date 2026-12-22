"use client";

import { useEffect, useRef, useState } from "react";

type SelectOption = { value: string; label: string };

type SelectFieldProps = {
  id: string;
  name: string;
  options: SelectOption[];
  defaultValue?: string;
  placeholder?: string;
  ariaLabel?: string;
};

/**
 * Admin form dropdown that submits its value through a hidden input.
 * Same monochrome listbox as the catalog FilterSelect (docs/DESIGN.md):
 * rounded-xl panel 8px under the trigger, grey hover, ✓ on the choice —
 * never a native <select> (its OS popup is blue and square).
 */
export default function SelectField({
  id,
  name,
  options,
  defaultValue = "",
  placeholder = "",
  ariaLabel,
}: SelectFieldProps) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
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

  const selected = options.find((option) => option.value === value);
  const label = selected ? selected.label : placeholder;

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((previous) => !previous)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        className="mt-1.5 flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-ink/15 bg-surface px-3.5 text-left text-sm transition-colors hover:border-ink"
      >
        <span className={`truncate ${selected ? "" : "text-muted"}`}>
          {label}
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
          aria-label={ariaLabel}
          className="absolute left-0 top-full z-20 mt-2 max-h-72 w-full min-w-56 overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-lift"
        >
          {options.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
            >
              <button
                type="button"
                onClick={() => {
                  setValue(option.value);
                  setOpen(false);
                }}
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
