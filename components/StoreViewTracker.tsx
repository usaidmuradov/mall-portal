"use client";

import { useEffect } from "react";

/** Analytics (Stage 4.3): one `store_card_view` event per store page view. */
export default function StoreViewTracker({ storeId }: { storeId: number }) {
  useEffect(() => {
    void fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "store_card_view", store_id: storeId }),
      keepalive: true,
    }).catch(() => {});
  }, [storeId]);

  return <span hidden aria-hidden="true" data-store-view-tracker={storeId} />;
}
