"use client";

/**
 * Delete button with a confirm dialog — posts the id to a Server Action.
 * Used for stores, categories and promos (Stage 3.3).
 */
export default function DeleteForm({
  action,
  id,
  label,
  confirmText,
  small = false,
}: {
  action: (formData: FormData) => Promise<void>;
  id: number;
  label: string;
  confirmText: string;
  small?: boolean;
}) {
  const className = small
    ? "inline-flex h-9 items-center justify-center rounded-lg border border-ink/15 px-4 text-xs font-medium transition-colors hover:border-ink hover:bg-ink hover:text-white"
    : "inline-flex h-11 items-center justify-center rounded-xl border border-ink/15 px-5 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-white";

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}
