"use client";

import { useEffect, useState } from "react";

/**
 * Desktop-only hero background video (Stage 6.9 performance pass): mounting
 * the player only on viewports ≥ md with motion allowed keeps the 2.2 MB mp4
 * off mobile loads (Lighthouse mobile LCP). The photo layer beneath acts as
 * the poster, so no `poster` attribute is set (it used to fetch the 383 KB
 * hero.jpg on top).
 */
export default function HeroVideo() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setShow(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  if (!show) return null;

  return (
    <video
      className="hero-video absolute inset-0 size-full object-cover [filter:saturate(.55)_contrast(1.02)]"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      tabIndex={-1}
    >
      <source src="/video/hero.mp4" type="video/mp4" />
    </video>
  );
}
