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
      className="flex flex-col rounded-xl border border-border bg-surface p-5"
    >
      <span className="w-fit rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-dark">
        {endsAtLabel}
      </span>
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-1 flex-1 text-sm text-muted">{description}</p>
      <Link
        href={`/dokonlar/${storeSlug}`}
        aria-label={`${storeName} — ${viewStoreLabel}`}
        className="mt-4 text-sm font-medium text-accent hover:text-accent-dark"
      >
        {storeName} →
      </Link>
    </li>
  );
}
