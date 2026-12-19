import Link from "next/link";

import { getDictionary } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getDictionary();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-20 text-center">
      <p className="text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {t.notFound.title}
      </h1>
      <p className="mt-2 text-muted">{t.notFound.text}</p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-dark"
      >
        {t.notFound.home}
      </Link>
    </div>
  );
}
