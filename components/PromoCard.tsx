"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export type PromoCardProps = {
  promoId: number;
  storeId: number;
  storeSlug: string;
  storeName: string;
  title: string;
  description: string;
  endsAtLabel: string;
  viewStoreLabel: string;
};

/**
 * Promo card + one "promo_view" event when the card becomes visible
 * (IntersectionObserver; at most once per browser session per promo —
 * ASSUMPTION-19 in docs/PRD.md).
 */
export default function PromoCard({
  promoId,
  storeId,
  storeSlug,
  storeName,
  title,
  description,
  endsAtLabel,
  viewStoreLabel,
}: PromoCardProps) {
  const cardRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const storageKey = `promo_view:${promoId}`;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();

          try {
            if (sessionStorage.getItem(storageKey)) return;
            sessionStorage.setItem(storageKey, "1");
          } catch {
            // sessionStorage can be blocked (private mode) — still send once.
          }

          void fetch("/api/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              type: "promo_view",
              store_id: storeId,
              payload: { promo_id: promoId },
            }),
            keepalive: true,
          }).catch(() => {});
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [promoId, storeId]);

  return (
    <li
      ref={cardRef}
      className="flex flex-col rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift"
    >
      <span className="w-fit rounded-full bg-ink px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white">
        {endsAtLabel}
      </span>
      <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
        {title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {description}
      </p>
      <Link
        href={`/dokonlar/${storeSlug}`}
        aria-label={`${storeName} — ${viewStoreLabel}`}
        className="mt-5 inline-flex items-center font-mono text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-accent"
      >
        {storeName} →
      </Link>
    </li>
  );
}
