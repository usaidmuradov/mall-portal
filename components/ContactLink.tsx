"use client";

import type { ReactNode } from "react";

/**
 * Analytics (Stage 4.3): a contact link (phone / Telegram) that records one
 * `contact_click` event before the browser opens the dialer / Telegram
 * (keepalive keeps the request alive while the page goes away).
 */
export default function ContactLink({
  href,
  kind,
  storeId,
  external = false,
  className,
  children,
}: {
  href: string;
  kind: "phone" | "telegram";
  storeId: number;
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={() => {
        void fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "contact_click",
            store_id: storeId,
            payload: { kind },
          }),
          keepalive: true,
        }).catch(() => {});
      }}
    >
      {children}
    </a>
  );
}
