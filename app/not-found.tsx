import Link from "next/link";

import { getDictionary } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getDictionary();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        404
      </p>
      <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight">
        {t.notFound.title}
      </h1>
      <p className="mt-3 text-muted">{t.notFound.text}</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
      >
        {t.notFound.home}
      </Link>
    </div>
  );
}
