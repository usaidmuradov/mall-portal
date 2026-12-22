"use client";

import { useEffect, useRef } from "react";

/**
 * Analytics (Stage 4.3): fires one `search` event when the enclosing search
 * form is submitted (reads the `q` field from the form data; keepalive lets
 * the request finish while the browser navigates to /dokonlar).
 */
export default function SearchEventTracker() {
  const markerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const form = markerRef.current?.closest("form");
    if (!form) return;
    const node = form as HTMLFormElement;

    function handleSubmit() {
      const data = new FormData(node);
      const query = String(data.get("q") ?? "").trim().slice(0, 120);
      if (query === "") return;
      void fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "search", payload: { q: query } }),
        keepalive: true,
      }).catch(() => {});
    }

    node.addEventListener("submit", handleSubmit);
    return () => node.removeEventListener("submit", handleSubmit);
  }, []);

  return (
    <span ref={markerRef} hidden aria-hidden="true" data-search-tracker="" />
  );
}
