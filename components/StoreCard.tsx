"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import MapPinIcon from "@/components/MapPinIcon";
import { pillGhostSm } from "@/components/pill";
import type { Dictionary } from "@/lib/i18n";
import type { StoreListItem } from "@/lib/queries";

/** Fallback monochrome cover when a store has no photo (Stage 6: photos first). */
const COVERS = [
  ["#f4f4f1", "#e3e3dd"],
  ["#efefec", "#d8d8d1"],
  ["#f7f7f5", "#e7e7e1"],
  ["#ecece8", "#ddddd6"],
];

function coverFor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash + char.charCodeAt(0)) % 997;
  const [from, to] = COVERS[hash % COVERS.length];
  return `linear-gradient(135deg, ${from} 0%, ${to} 100%)`;
}

export default function StoreCard({
  store,
  t,
  eager = false,
}: {
  store: StoreListItem;
  t: Dictionary;
  /**
   * Above-the-fold LCP card (Stage 6.9): render `is-in` from the server and
   * load the cover eagerly with high priority — the photo can paint before
   * hydration, so the reveal animation no longer delays LCP.
   */
  eager?: boolean;
}) {
  const cardRef = useRef<HTMLLIElement | null>(null);
  const [inView, setInView] = useState(eager);
  const [imageFailed, setImageFailed] = useState(false);

  // One observer per card (same as PromoCard): each card rises when it enters
  // the viewport while scrolling — the old list-level `immediate` reveal played
  // at mount, while the grid was still below the fold (docs/lessons.md 2026-12-24).
  useEffect(() => {
    if (eager) return;
    const node = cardRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [eager]);

  return (
    <li
      ref={cardRef}
      className={`reveal${inView ? " is-in" : ""} group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift`}
    >
      {store.photoUrl !== "" && !imageFailed ? (
        <div aria-hidden="true" className="relative h-28 overflow-hidden bg-[#eceae4]">
          <Image
            src={store.photoUrl}
            alt=""
            fill
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eager ? "high" : undefined}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover [filter:saturate(.55)_contrast(1.02)]"
            onError={() => setImageFailed(true)}
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="flex h-28 items-center justify-center"
          style={{ backgroundImage: coverFor(store.slug) }}
        >
          <span className="font-display text-4xl font-semibold text-ink/60">
            {store.name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">
            {store.categoryName}
          </span>
          <Link
            href={`/xarita?floor=${store.floorNumber}&store=${store.slug}`}
            aria-label={t.store.mapAria.replace("{name}", store.name)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-ink/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:border-ink hover:bg-ink hover:text-white"
          >
            <MapPinIcon className="size-3" />
            {store.floorNumber}-{t.store.floorSuffix}
          </Link>
        </div>
        <h2 className="mt-3 font-display text-lg font-semibold tracking-tight">
          <Link
            href={`/dokonlar/${store.slug}`}
            className="transition-colors hover:text-muted"
          >
            {store.name}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
          {store.description}
        </p>
        <div className="mt-4 flex items-center justify-between gap-2 text-sm">
          <span className="font-mono text-[11px] text-muted">{store.hours}</span>
          <Link
            href={`/dokonlar/${store.slug}`}
            className={`${pillGhostSm} shrink-0`}
          >
            {t.home.viewStore} →
          </Link>
        </div>
      </div>
    </li>
  );
}
