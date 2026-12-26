import Link from "next/link";

import { pillGhostSm } from "@/components/pill";
import { PHONE_HREF } from "@/lib/contact";
import { MALL_CLOSE_LABEL, MALL_OPEN_LABEL } from "@/lib/hours";
import type { Dictionary } from "@/lib/i18n";

type VisitStripProps = {
  t: Dictionary;
  /** True while the mall is open in Tashkent time (computed by `lib/hours.ts`). */
  open: boolean;
};

/**
 * Visit strip under the home hero (Stage 6.8, docs/DESIGN_6.8.md §3): open
 * status, hours, address, phone and the map link with the shared footer data.
 */
export default function VisitStrip({ t, open }: VisitStripProps) {
  return (
    <section
      aria-label={t.home.visitLabel}
      className="border-b border-border bg-surface"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3.5 text-sm sm:px-6">
        <span className="inline-flex items-center gap-2 font-medium">
          <span
            aria-hidden="true"
            className={
              open
                ? "size-2 rounded-full bg-ink"
                : "size-2 rounded-full border border-ink/50"
            }
          />
          {open
            ? t.home.openNow.replace("{time}", MALL_CLOSE_LABEL)
            : t.home.closedNow.replace("{time}", MALL_OPEN_LABEL)}
        </span>
        <span className="text-muted">{t.footer.hours}</span>
        <span className="text-muted">{t.footer.address}</span>
        <a
          href={PHONE_HREF}
          className="font-mono text-[13px] text-foreground transition-colors hover:text-muted"
        >
          {t.footer.phone}
        </a>
        <Link href="/xarita" className={`${pillGhostSm} sm:ml-auto`}>
          {t.store.viewOnMap} →
        </Link>
      </div>
    </section>
  );
}
