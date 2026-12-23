"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

type RevealTag = "div" | "section" | "article" | "ul" | "header";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: RevealTag;
  /**
   * Play the rise as soon as the element mounts (list updates — e.g. the catalog
   * filter) instead of waiting for the element to scroll into the viewport.
   */
  immediate?: boolean;
  /**
   * Above-the-fold content (Stage 5.4, Lighthouse LCP): render the `is-in`
   * state already on the server, so the first paint is visible without waiting
   * for hydration + IntersectionObserver; the rise animation still plays on
   * load. Keep it off for below-the-fold blocks — they scroll-reveal as before.
   */
  eager?: boolean;
};

/**
 * Reveal wrapper: adds `.is-in` when the element enters the viewport (or on
 * mount in `immediate` mode, or from the server in `eager` mode). CSS plays
 * `revealRise`; `delay` shifts the start; `reveal-list` staggers the children
 * through nth-child delays. `prefers-reduced-motion` disables it.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
  immediate = false,
  eager = false,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(eager);

  useEffect(() => {
    if (eager) return;
    if (immediate) {
      // Next frame, so the first paint is the hidden state and the rise runs.
      const raf = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(raf);
    }

    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      // Older browser without IntersectionObserver: reveal on the next tick.
      const timer = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(timer);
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate, eager]);

  const Tag = as;

  return (
    <Tag
      ref={ref as never}
      className={`reveal${inView ? " is-in" : ""} ${className}`.trim()}
      style={delay > 0 ? { animationDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
