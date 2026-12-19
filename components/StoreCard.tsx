import Link from "next/link";

import type { Dictionary } from "@/lib/i18n";
import type { StoreListItem } from "@/lib/queries";

export default function StoreCard({
  store,
  t,
}: {
  store: StoreListItem;
  t: Dictionary;
}) {
  return (
    <li className="flex flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent-dark">
          {store.categoryName}
        </span>
        <span className="text-muted">
          {store.floorNumber}-{t.store.floorSuffix}
        </span>
      </div>
      <h2 className="mt-3 text-lg font-semibold tracking-tight">
        <Link href={`/dokonlar/${store.slug}`} className="hover:text-accent">
          {store.name}
        </Link>
      </h2>
      <p className="mt-1 flex-1 text-sm text-muted">{store.description}</p>
      <div className="mt-4 flex items-center justify-between gap-2 text-sm">
        <span className="text-muted">{store.hours}</span>
        <Link
          href={`/dokonlar/${store.slug}`}
          className="shrink-0 font-medium text-accent hover:text-accent-dark"
        >
          {t.home.viewStore} →
        </Link>
      </div>
    </li>
  );
}
