"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { pillGhostSm } from "@/components/pill";

export type PromoCardProps = {
  promoId: number;
  storeId: number;
  storeSlug: string;
  storeName: string;
  title: string;
  description: string;
  endsAtLabel: string;
  viewStoreLabel: string;
  imageUrl?: string;
  /** First row cards: load the cover eagerly so it can be the LCP image. */
  eager?: boolean;
};

/**
 * Promo card: rises on scroll (own IntersectionObserver → `.reveal.is-in`) and
 * sends one "promo_view" event when the card becomes visible (at most once per
 * browser session per promo — ASSUMPTION-19 in docs/PRD.md).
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
  imageUrl = "",
  eager = false,
}: PromoCardProps) {
  const cardRef = useRef<HTMLLIElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(raf);
    }

    const storageKey = `promo_view:${promoId}`;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          setInView(true);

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
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [promoId, storeId]);

  return (
    <li
      ref={cardRef}
      className={`reveal${inView ? " is-in" : ""} flex flex-col rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift`}
    >
      {imageUrl !== "" && (
        <div aria-hidden="true" className="relative mb-4 h-32 overflow-hidden rounded-xl bg-[#eceae4]">
          <Image
            src={imageUrl}
            alt=""
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover [filter:saturate(.55)_contrast(1.02)]"
          />
        </div>
      )}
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
        className={`${pillGhostSm} mt-5 w-fit`}
      >
        {storeName} →
      </Link>
    </li>
  );
}
