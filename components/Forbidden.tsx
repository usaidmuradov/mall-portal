import Link from "next/link";

import type { Dictionary } from "@/lib/i18n";

/**
 * 403-style notice rendered by a guarded layout when the role is wrong
 * (e.g. a tenant opening /admin). Links to the user's own area instead of a
 * redirect loop.
 */
export default function Forbidden({
  t,
  homeHref,
}: {
  t: Dictionary;
  homeHref: string;
}) {
  return (
    <div className="mx-auto w-full max-w-md px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        403
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        {t.forbidden.title}
      </h1>
      <p className="mt-3 text-muted">{t.forbidden.text}</p>
      <Link
        href={homeHref}
        className="mt-7 inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-ink-soft"
      >
        {t.forbidden.home} →
      </Link>
    </div>
  );
}
